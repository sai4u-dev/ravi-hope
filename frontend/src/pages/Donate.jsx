import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiGet, apiPost, API_URL } from '../api.js';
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
  const donateInfo=data.donateInfo||{};
  const [searchParams]=useSearchParams();
  const initialPurpose = searchParams.get('purpose') || 'General Fund';
  const [form,setForm]=useState({ donorName:'', countryCode:'+91', donorPhone:'', donorEmail:'', amount:'25', frequency:'one-time', purpose: initialPurpose });
  const formRef=useRef(form);
  formRef.current=form;
  useReveal([form.frequency]);
  // Sync purpose when arriving via /donate?purpose=X (SPA nav doesn't remount)
  useEffect(()=>{
    const p=searchParams.get('purpose');
    if(p && p!==formRef.current.purpose) setForm(prev=>({...prev,purpose:p}));
  },[searchParams]);
  const [activeAmount,setActiveAmount]=useState('25');
  const [message,setMessage]=useState('');
  const [msgType,setMsgType]=useState('info'); // info, success, error
  const [paypalConfig,setPaypalConfig]=useState(null);
  const donationRef=useRef(null);
  const [paypalError,setPaypalError]=useState('');
  const [loading,setLoading]=useState(false);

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

  return <>
    <section className="hero"><div className="container grid grid-2">
      <div>
        <p className="eyebrow">Secure • PayPal protected • Matthew 24:14</p>
        <h1>{donateInfo.title || 'Welcome to our donation page!'}</h1>
        <p className="lead">{donateInfo.text || 'We spread the gospel by evangelizing the unreached, planting churches, drilling bore wells, caring for orphans and elderly, distributing Telugu Bibles, and helping persecuted Christians.'}</p>
        <div className="scripture-box" style={{marginTop:14}}>{org.donationScripture || '“The gospel shall be preached in all the world...” — Matthew 24:14'}</div>
        <div className="trust-strip">
          <span>🔒 256-bit SSL</span>
          <span>PayPal Verified</span>
          <span>Every dollar counts</span>
        </div>
      </div>
      <div className="card">
        <h3 style={{margin:'0 0 8px'}}>Your Gift Preaches & Provides</h3>
        <div style={{display:'grid',gap:8,fontSize:'.9rem'}}>
          <div style={{display:'flex',justifyContent:'space-between',padding:'10px 12px',background:'var(--surface-2)',borderRadius:10}}><strong>$10</strong><span>Telugu Bible for a new believer</span></div>
          <div style={{display:'flex',justifyContent:'space-between',padding:'10px 12px',background:'var(--surface-2)',borderRadius:10}}><strong>$25</strong><span>Blanket + mosquito net kit</span></div>
          <div style={{display:'flex',justifyContent:'space-between',padding:'10px 12px',background:'var(--surface-2)',borderRadius:10}}><strong>$50</strong><span>Share in a sewing machine</span></div>
          <div style={{display:'flex',justifyContent:'space-between',padding:'10px 12px',background:'#fff6dc',borderRadius:10,border:'1px solid var(--gold-border)'}}><strong>$100</strong><span>Share in a bore well</span></div>
        </div>
        <p className="small-note" style={{marginTop:10}}>✓ No donation too small. {donateInfo.phoneNote || 'Call +91-9182580729 or email dwellforchrist@gmail.com to give by phone/mail.'}</p>
      </div>
    </div></section>

    <section className="section"><div className="container grid grid-2">
      <form className="card form" aria-label="Donation form" onSubmit={handleTestDonation}>
        <h2 style={{marginBottom:4}}>Your Details</h2>
        <p className="small-note">We’ll email your receipt and impact update. Phone is required for stewardship contact.</p>

        <label htmlFor="donorName" style={{fontWeight:700}}>Full Name *</label>
        <input id="donorName" className="input" type="text" placeholder="e.g., Sarah Johnson" required value={form.donorName} onChange={e=>update('donorName',e.target.value)} />

        <div className="grid grid-2">
          <div><label htmlFor="countryCode" style={{fontWeight:700}}>Country Code</label><input id="countryCode" className="input" type="text" required value={form.countryCode} onChange={e=>update('countryCode',e.target.value)} placeholder="+1"/></div>
          <div><label htmlFor="donorPhone" style={{fontWeight:700}}>Phone *</label><input id="donorPhone" className="input" type="tel" placeholder="555-0123" required value={form.donorPhone} onChange={e=>update('donorPhone',e.target.value)} /></div>
        </div>

        <label htmlFor="donorEmail" style={{fontWeight:700}}>Email *</label>
        <input id="donorEmail" className="input" type="email" placeholder="you@example.com" required value={form.donorEmail} onChange={e=>update('donorEmail',e.target.value)} />

        <label style={{fontWeight:700}}>Amount (USD) *</label>
        <div className="donation-amounts">
          {['10','25','50','100','custom'].map(v=> <button key={v} type="button" className={`amount-btn ${activeAmount===v?'active':''}`} onClick={()=>amountClick(v)}>{v==='custom'?'Custom':`$${v}`}</button>)}
        </div>
        <input id="donationAmount" className="input" type="number" min="1" step="1" value={form.amount} aria-label="Donation amount in USD" placeholder="Enter amount" onChange={e=>update('amount',e.target.value)} />

        <label style={{fontWeight:700}}>Frequency</label>
        <div className="frequency-options">
          {['one-time','monthly','yearly'].map(v=> <label key={v} className="choice-pill"><input type="radio" name="frequency" value={v} checked={form.frequency===v} onChange={e=>update('frequency',e.target.value)} /> {v==='one-time'?'One time': v[0].toUpperCase()+v.slice(1)}</label>)}
        </div>
        {isRecurring && <p className="small-note" style={{background:'#fff6dc',padding:8,borderRadius:8,border:'1px solid var(--gold-border)'}}>Recurring gifts use PayPal Subscriptions — you can manage or cancel anytime in PayPal. Featured: secure vault.</p>}

        <label htmlFor="donationPurpose" style={{fontWeight:700}}>Purpose</label>
        <select id="donationPurpose" className="input" value={form.purpose} onChange={e=>update('purpose',e.target.value)}>
          <option>General Fund</option>
          <option>Bore Wells — Clean Water</option>
          <option>Blankets & Winter Relief</option>
          <option>Children & Orphan Care</option>
          <option>Telugu Bibles</option>
          <option>Sewing Machines for Widows</option>
          <option>Church Planting & Village Work</option>
          <option>Pastors Bible Conference</option>
        </select>

        {/* PayPal Button Area */}
        <div style={{marginTop:6}}>
          <p style={{fontWeight:700,marginBottom:8}}>PayPal Secure Checkout</p>
          {!isValid && <p className="small-note" style={{padding:8,background:'#fff4d6',borderRadius:8,border:'1px solid #ecd9a6'}}>Complete name, phone, email and amount to enable PayPal.</p>}
          {paypalLoadError && <p className="small-note" style={{padding:8,background:'#ffe8e8',borderRadius:8,border:'1px solid #f0b0b0',color:'#8a1a1a'}}>{paypalLoadError} <br/>Set <code>PAYPAL_CLIENT_ID</code> in backend .env and <code>VITE_PAYPAL_CLIENT_ID</code> in frontend for live payments. Sandbox client ID works for testing.</p>}
          {paypalError && <p className="small-note" style={{padding:8,background:'#ffe8e8',borderRadius:8,border:'1px solid #f0b0b0',color:'#8a1a1a'}}>{paypalError}</p>}
          <div id="paypal-button-container" style={{minHeight:50,opacity: isValid?1:.55, pointerEvents: isValid?'auto':'none'}} />
          <p className="small-note" style={{textAlign:'center',marginTop:6}}>🔒 Protected by PayPal • No card stored on our servers</p>
          {message && <div style={{padding:10,borderRadius:10, background: msgType==='success'?'#e6f7ea': msgType==='error'?'#ffe8e8':'#eef7ef', border:'1px solid '+(msgType==='success'?'#c4e9cc':msgType==='error'?'#f0b0b0':'var(--border)'), fontSize:'.88rem', marginTop:8}}>{message}</div>}
        </div>

        <details style={{marginTop:8}}>
          <summary className="small-note" style={{cursor:'pointer'}}>Alternative: Save without PayPal (demo)</summary>
          <button className="btn" type="submit" disabled={loading} style={{marginTop:8,width:'100%'}}>{loading?'Saving…':'Save Donation Record (no charge)'}</button>
          <p className="small-note">For testing without PayPal credentials — creates a pending donation for admin review.</p>
        </details>
      </form>

      <div style={{display:'grid',gap:14}}>
        <div className="card">
          <h3>What happens next?</h3>
          <ol className="small-note" style={{lineHeight:1.9,paddingLeft:18}}>
            <li>Click PayPal button → secure PayPal window</li>
            <li>Pay with PayPal balance, card, or bank</li>
            <li>We capture instantly & email your receipt</li>
            <li>You get photo updates from the field</li>
          </ol>
          <p className="small-note">Questions? <a href="/contact" style={{color:'var(--green)',fontWeight:700}}>Contact donor care →</a></p>
        </div>
        <div className="card" style={{background:'var(--green)',color:'#fff',borderColor:'var(--green)'}}>
          <h3 style={{color:'#fff',marginTop:0}}>Monthly Miracle</h3>
          <p style={{opacity:.92}}>Give $25/month and sponsor a child’s learning + meals for a full year. 12 reports, 12 prayers, 12 moments of hope — see your impact unfold.</p>
          <button className="btn" style={{background:'#fff',color:'var(--green)',borderColor:'#fff',marginTop:8}} onClick={()=>{update('frequency','monthly'); update('amount','25'); setActiveAmount('25'); window.scrollTo({top:0,behavior:'smooth'});}}>Choose $25 Monthly</button>
        </div>
        <div className="admin-card">
          <strong style={{fontSize:'.86rem'}}>Need a tax receipt?</strong>
          <p className="small-note">All completed PayPal gifts generate an official receipt. For wires/stock gifts, email {org.email}.</p>
        </div>
      </div>
    </div></section>
  </>;
}
