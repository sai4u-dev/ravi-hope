import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiGet, apiPost } from '../api.js';
import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';

function usePayPal(clientId, vault=false){
  const [ready,setReady]=useState(!!window.paypal);
  const [error,setError]=useState('');
  useEffect(()=>{
    if(window.paypal) { setReady(true); return; }
    const existing=document.querySelector('script[data-paypal-sdk]');
    if(existing){ existing.addEventListener('load',()=>setReady(true)); existing.addEventListener('error',()=>setError('PayPal failed to load')); return; }
    if(!clientId || clientId==='test'){ setError('PayPal not configured — set VITE_PAYPAL_CLIENT_ID or backend PAYPAL_CLIENT_ID. Donations will be saved but not charged in demo.'); return; }
    const script=document.createElement('script');
    const params = `client-id=${clientId}&currency=USD&intent=capture${vault?'&vault=true':''}`;
    script.src=`https://www.paypal.com/sdk/js?${params}`;
    script.dataset.paypalSdk='true';
    script.onload=()=>setReady(true);
    script.onerror=()=>setError('PayPal SDK failed to load. Check client ID and network.');
    document.body.appendChild(script);
  },[clientId, vault]);
  return { ready, error };
}

export default function Donate(){
  const { data } = useContent();
  const org=data.org||{};
  const di=data.donateInfo||{};
  const [searchParams]=useSearchParams();
  const [form,setForm]=useState({ donorName:'', countryCode:'+91', donorPhone:'', donorEmail:'', amount:'', frequency:'one-time', purpose: searchParams.get('purpose') || '' });
  const formRef=useRef(form);
  formRef.current=form;
  useReveal([form.frequency]);
  // Sync purpose when arriving via /donate?purpose=X (SPA nav doesn't remount)
  useEffect(()=>{
    const p=searchParams.get('purpose');
    if(p && p!==formRef.current.purpose) setForm(prev=>({...prev,purpose:p}));
  },[searchParams]);
  const [activeAmount,setActiveAmount]=useState('');
  const [message,setMessage]=useState('');
  const [msgType,setMsgType]=useState('info'); // info, success, error
  const [paypalConfig,setPaypalConfig]=useState(null);
  const donationRef=useRef(null);
  const [paypalError,setPaypalError]=useState('');
  const [loading,setLoading]=useState(false);

  const presetAmounts=useMemo(()=> (di.amounts||[]).map(String).filter(Boolean), [di.amounts]);
  const purposes=useMemo(()=> (di.purposes||[]).filter(Boolean), [di.purposes]);

  // Defaults for amount/purpose come from the DB content once loaded
  useEffect(()=>{
    if(!formRef.current.purpose && purposes.length){
      setForm(prev=> prev.purpose ? prev : {...prev, purpose: purposes[0]});
    }
    if(!formRef.current.amount && presetAmounts.length){
      const def=presetAmounts[1] || presetAmounts[0];
      setForm(prev=> prev.amount ? prev : {...prev, amount: def});
      setActiveAmount(def);
    }
  },[purposes, presetAmounts]);

  const isValid = useMemo(()=> form.donorName.trim().length>=2 && /\S+@\S+\.\S+/.test(form.donorEmail) && form.donorPhone.trim().length>=6 && Number(form.amount)>=1, [form]);
  const update=(k,v)=> setForm(prev=>({...prev,[k]:v}));

  // Fetch paypal config from backend for clientId fallback
  useEffect(()=>{
    apiGet('/api/paypal/config').then(setPaypalConfig).catch(()=>{});
  },[]);

  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID || paypalConfig?.clientId || 'test';
  const { ready: paypalReady, error: paypalLoadError } = usePayPal(clientId, form.frequency!=='one-time');

  const isRecurring = form.frequency==='monthly' || form.frequency==='yearly';

  const amountClick=(value)=>{
    setActiveAmount(value);
    if(value==='custom') update('amount','');
    else update('amount',value);
  };

  // Render PayPal buttons whenever validity or frequency changes - but without infinite loop
  useEffect(()=>{
    if(!paypalReady || !isValid || !document.querySelector('#paypal-button-container')) return;
    const container=document.querySelector('#paypal-button-container');
    if(!container) return;
    container.innerHTML='';
    setPaypalError('');
    const paypal=window.paypal;
    if(!paypal) return;

    const style={ layout:'vertical', color:'gold', shape:'rect', label:'donate', height:44 };

    if(isRecurring){
      // Subscription flow (uses liveForm ref to avoid stale amount/purpose)
      try{
        paypal.Buttons({
          style,
          createSubscription: async ()=>{
            setMessage('Creating subscription…'); setMsgType('info');
            try{
              const liveForm=formRef.current;
              const res=await apiPost('/api/paypal/create-subscription', liveForm);
              donationRef.current=res.donationId;
              return res.subscriptionId;
            }catch(e){
              setPaypalError(e.message);
              setMessage(e.message); setMsgType('error');
              throw e;
            }
          },
          onApprove: async (data)=>{
            const liveForm=formRef.current;
            setMessage(`Thank you, ${liveForm.donorName}! Your ${liveForm.frequency} gift of $${liveForm.amount} is active — PayPal ID ${data.subscriptionID}.`); setMsgType('success');
            setTimeout(()=> window.location.href='/success', 1500);
          },
          onCancel: ()=>{ window.location.href='/cancel'; },
          onError: err=>{
            console.error(err);
            const m=err?.message || 'Subscription failed. Try one-time or contact us.';
            setPaypalError(m); setMessage(m); setMsgType('error');
          }
        }).render('#paypal-button-container');
      }catch(e){ setPaypalError(e.message); }
    } else {
      paypal.Buttons({
        style,
        createOrder: async ()=>{
          setMessage('Creating secure PayPal order…'); setMsgType('info');
          const liveForm=formRef.current;
          const data=await apiPost('/api/paypal/create-order', liveForm);
          donationRef.current=data.donationId;
          return data.orderId;
        },
        onApprove: async (data)=>{
          setMessage('Capturing payment…'); setMsgType('info');
          try{
            const result=await apiPost('/api/paypal/capture-order', { orderId:data.orderID, donationId:donationRef.current });
            const liveForm=formRef.current;
            setMessage(`Thank you, ${result.donorName || liveForm.donorName}! Your $${liveForm.amount} gift is complete. A PayPal receipt was emailed.`); setMsgType('success');
            setTimeout(()=> window.location.href='/success', 1400);
          }catch(e){ setMessage(e.message); setMsgType('error'); }
        },
        onCancel: ()=>{ window.location.href='/cancel'; },
        onError: err=>{
          console.error(err);
          const m=err?.message || 'Payment could not be completed. Please try again.';
          setPaypalError(m); setMessage(m); setMsgType('error');
        }
      }).render('#paypal-button-container');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[paypalReady, isValid, isRecurring]);

  const handleTestDonation=async(e)=>{
    e.preventDefault();
    if(!isValid){ setMessage('Please complete all donor fields and a valid amount ($1+).'); setMsgType('error'); return; }
    setLoading(true);
    setMessage('');
    try{
      if(isRecurring){
        setMessage('Recurring is PayPal-only. Please use the PayPal button above. If it is not visible, check PayPal config.');
        setMsgType('info');
      }else{
        // Demo without PayPal: still create donation record
        const r=await apiPost('/api/paypal/create-order', form);
        setMessage(`Demo order created (${r.orderId}). In production, capture via PayPal. Donation ID: ${r.donationId}`);
        setMsgType('success');
      }
    }catch(err){ setMessage(err.message); setMsgType('error'); }
    finally{ setLoading(false); }
  };

  const tiers = (di.tiers || []).filter(t => t && (t.amount || t.label));
  const steps = (di.steps || []).filter(Boolean);
  const monthlyAmount = presetAmounts[1] || presetAmounts[0] || '';

  return <>
    <section className="section" style={{paddingTop:28,paddingBottom:18}}><div className="container">
      {di.eyebrow && <p className="eyebrow">{di.eyebrow}</p>}
      <div className="grid grid-2" style={{gap:16,alignItems:'start'}}>
        <div>
          {di.title && <h1 style={{margin:'6px 0 8px',fontSize:'clamp(1.6rem,3vw,2.4rem)'}}>{di.title}</h1>}
          {di.text && <p className="small-note" style={{margin:0}}>{di.text}</p>}
        </div>
        {tiers.length > 0 && (
          <div className="card" style={{padding:12}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:6,fontSize:'.82rem'}}>
              {tiers.map((t,i)=> <div key={i} style={{padding:'7px 8px',background:'var(--surface-2)',border:'1px solid var(--border)'}}><strong>{t.amount}</strong> {t.label}</div>)}
            </div>
          </div>
        )}
      </div>
    </div></section>

    <section className="section" style={{paddingTop:0}}><div className="container grid grid-2" style={{gap:14,alignItems:'start'}}>
      <form className="card form" aria-label="Donation form" onSubmit={handleTestDonation} style={{gap:8,padding:14}}>
        {di.formTitle && <h2 style={{margin:0,fontSize:'1.2rem'}}>{di.formTitle}</h2>}

        <div className="grid grid-2" style={{gap:8}}>
          <div><label htmlFor="donorName" style={{fontWeight:700,fontSize:'.82rem'}}>Full Name *</label><input id="donorName" className="input" type="text" placeholder="Your name" required value={form.donorName} onChange={e=>update('donorName',e.target.value)} /></div>
          <div><label htmlFor="donorEmail" style={{fontWeight:700,fontSize:'.82rem'}}>Email *</label><input id="donorEmail" className="input" type="email" placeholder="you@example.com" required value={form.donorEmail} onChange={e=>update('donorEmail',e.target.value)} /></div>
        </div>

        <div className="grid grid-2" style={{gap:8}}>
          <div><label htmlFor="countryCode" style={{fontWeight:700,fontSize:'.82rem'}}>Code</label><input id="countryCode" className="input" type="text" required value={form.countryCode} onChange={e=>update('countryCode',e.target.value)} placeholder="+91"/></div>
          <div><label htmlFor="donorPhone" style={{fontWeight:700,fontSize:'.82rem'}}>Phone *</label><input id="donorPhone" className="input" type="tel" placeholder="Phone number" required value={form.donorPhone} onChange={e=>update('donorPhone',e.target.value)} /></div>
        </div>

        <div className="grid grid-2" style={{gap:8}}>
          <div>
            <label style={{fontWeight:700,fontSize:'.82rem'}}>Amount (USD) *</label>
            <div className="donation-amounts" style={{gap:6,marginBottom:6}}>
              {presetAmounts.map(v=> <button key={v} type="button" className={`amount-btn ${activeAmount===v?'active':''}`} onClick={()=>amountClick(v)} style={{padding:'6px 8px',fontSize:'.8rem'}}>{`$${v}`}</button>)}
              <button type="button" className={`amount-btn ${activeAmount==='custom'?'active':''}`} onClick={()=>amountClick('custom')} style={{padding:'6px 8px',fontSize:'.8rem'}}>Custom</button>
            </div>
            <input id="donationAmount" className="input" type="number" min="1" step="1" value={form.amount} aria-label="Donation amount in USD" placeholder="Amount" onChange={e=>{update('amount',e.target.value); setActiveAmount(presetAmounts.includes(e.target.value)?e.target.value:'');}} />
          </div>
          <div>
            <label htmlFor="donationPurpose" style={{fontWeight:700,fontSize:'.82rem'}}>Purpose</label>
            <select id="donationPurpose" className="input" value={form.purpose} onChange={e=>update('purpose',e.target.value)}>
              {purposes.map((p,i)=> <option key={i}>{p}</option>)}
            </select>
            <label style={{fontWeight:700,fontSize:'.82rem',marginTop:8,display:'block'}}>Frequency</label>
            <div className="frequency-options" style={{gap:6}}>
              {['one-time','monthly','yearly'].map(v=> <label key={v} className="choice-pill" style={{padding:'6px 8px',fontSize:'.8rem'}}><input type="radio" name="frequency" value={v} checked={form.frequency===v} onChange={e=>update('frequency',e.target.value)} /> {v==='one-time'?'Once': v[0].toUpperCase()+v.slice(1)}</label>)}
            </div>
          </div>
        </div>

        {isRecurring && di.recurringNote && <p className="small-note" style={{margin:0,background:'#fff6dc',padding:'6px 8px',border:'1px solid var(--gold-border)'}}>{di.recurringNote}</p>}

        <div style={{marginTop:2}}>
          <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',marginBottom:6}}>
            {di.paypalHeading && <p style={{fontWeight:700,margin:0,fontSize:'.9rem'}}>{di.paypalHeading}</p>}
            {di.secureLabel && <span className="small-note">{di.secureLabel}</span>}
          </div>
          {!isValid && di.invalidNote && <p className="small-note" style={{margin:'0 0 6px',padding:'6px 8px',background:'#fff4d6',border:'1px solid #ecd9a6'}}>{di.invalidNote}</p>}
          {paypalLoadError && <p className="small-note" style={{margin:'0 0 6px',padding:'6px 8px',background:'#ffe8e8',border:'1px solid #f0b0b0',color:'#8a1a1a'}}>{paypalLoadError}</p>}
          {paypalError && <p className="small-note" style={{margin:'0 0 6px',padding:'6px 8px',background:'#ffe8e8',border:'1px solid #f0b0b0',color:'#8a1a1a'}}>{paypalError}</p>}
          <div id="paypal-button-container" style={{minHeight:45,opacity:isValid?1:.55,pointerEvents:isValid?'auto':'none'}} />
          {message && <div style={{padding:'8px 10px', background:msgType==='success'?'#e6f7ea':msgType==='error'?'#ffe8e8':'#eef7ef', border:'1px solid '+(msgType==='success'?'#c4e9cc':msgType==='error'?'#f0b0b0':'var(--border)'), fontSize:'.84rem', marginTop:6}}>{message}</div>}
        </div>

        {di.demoSummary && (
          <details>
            <summary className="small-note" style={{cursor:'pointer'}}>{di.demoSummary}</summary>
            {di.demoButton && <button className="btn" type="submit" disabled={loading} style={{marginTop:6,width:'100%'}}>{loading ? (di.savingButton || '…') : di.demoButton}</button>}
          </details>
        )}
      </form>

      <div style={{display:'grid',gap:10}}>
        {(di.stepsTitle || steps.length > 0) && (
          <div className="card" style={{padding:14}}>
            {di.stepsTitle && <h3 style={{margin:'0 0 6px',fontSize:'1rem'}}>{di.stepsTitle}</h3>}
            <div className="small-note" style={{lineHeight:1.7}}>
              {steps.map((s,i)=> <div key={i}>{i+1}. {s}</div>)}
            </div>
          </div>
        )}
        {(di.monthlyTitle || di.monthlyText || di.monthlyButton) && (
          <div className="card" style={{padding:14,background:'var(--green)',color:'#fff',borderColor:'var(--green)'}}>
            {di.monthlyTitle && <h3 style={{color:'#fff',margin:'0 0 6px',fontSize:'1rem'}}>{di.monthlyTitle}</h3>}
            {di.monthlyText && <p className="small-note" style={{color:'rgba(255,255,255,.92)',margin:'0 0 8px'}}>{di.monthlyText}</p>}
            {di.monthlyButton && <button className="btn" type="button" style={{background:'#fff',color:'var(--green)',borderColor:'#fff'}} onClick={()=>{update('frequency','monthly'); update('amount',monthlyAmount); setActiveAmount(monthlyAmount); window.scrollTo({top:0,behavior:'smooth'});}}>{di.monthlyButton}</button>}
          </div>
        )}
        {(di.helpTitle || org.email || org.phone) && (
          <div className="admin-card" style={{padding:12}}>
            {di.helpTitle && <strong style={{fontSize:'.84rem'}}>{di.helpTitle}</strong>}
            <p className="small-note" style={{margin:'4px 0 0'}}>{[org.email, org.phone].filter(Boolean).join(' · ')}</p>
          </div>
        )}
      </div>
    </div></section>
  </>;
}
