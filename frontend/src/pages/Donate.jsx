import { useEffect, useMemo, useRef, useState } from 'react';
import { apiPost } from '../api.js';

const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID || 'test';

function loadPayPalSdk() {
  return new Promise((resolve, reject) => {
    if (window.paypal) return resolve(window.paypal);
    const existing = document.querySelector('script[data-paypal-sdk]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.paypal));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=USD&intent=capture`;
    script.dataset.paypalSdk = 'true';
    script.onload = () => resolve(window.paypal);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export default function Donate() {
  const [form, setForm] = useState({ donorName: '', countryCode: '+1', donorPhone: '', donorEmail: '', amount: '25', frequency: 'one-time', purpose: 'General Fund' });
  const [message, setMessage] = useState('');
  const donationRef = useRef(null);
  const [activeAmount, setActiveAmount] = useState('25');
  const isValid = useMemo(() => form.donorName && form.donorPhone && /\S+@\S+\.\S+/.test(form.donorEmail) && Number(form.amount) >= 1, [form]);
  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  useEffect(() => {
    let mounted = true;
    loadPayPalSdk().then(paypal => {
      if (!mounted || !paypal || !document.querySelector('#paypal-button-container')) return;
      document.querySelector('#paypal-button-container').innerHTML = '';
      paypal.Buttons({
        style: { layout: 'vertical', shape: 'rect' },
        createOrder: async () => {
          if (!isValid) throw new Error('Complete donor details before payment.');
          const data = await apiPost('/api/paypal/create-order', form);
          donationRef.current = data.donationId;
          return data.orderId;
        },
        onApprove: async (data) => {
          const result = await apiPost('/api/paypal/capture-order', { orderId: data.orderID, donationId: donationRef.current, donor: form });
          setMessage(`Thank you, ${result.donorName || form.donorName || 'friend'}. Your donation was successful.`);
          setTimeout(() => { window.location.href = '/success'; }, 1200);
        },
        onCancel: () => { window.location.href = '/cancel'; },
        onError: err => { console.error(err); setMessage(err.message || 'Payment could not be completed. Please try again.'); }
      }).render('#paypal-button-container');
    }).catch(() => setMessage('PayPal could not load. Check your PayPal client ID and internet connection.'));
    return () => { mounted = false; };
  }, [isValid, form]); 

  const amountClick = (value) => {
    setActiveAmount(value);
    if (value === 'custom') update('amount', ''); else update('amount', value);
  };

  return <>
    <section className="hero"><div className="container grid grid-2"><div><p className="eyebrow">Secure Christian giving</p><h1>Fund the mission once, monthly, or yearly.</h1><p className="lead">Your support helps children, families, widows, students, healthcare camps, emergency relief, and faith-inspired community service.</p><div className="scripture-box">“It is more blessed to give than to receive.” — Acts 20:35</div></div><div className="card"><h3>Donation Impact</h3><p><strong>$10</strong> learning supplies or Bible resources.</p><p><strong>$25</strong> family food and hygiene support.</p><p><strong>$50</strong> healthcare outreach support.</p><p><strong>$100</strong> child and family care sponsorship.</p></div></div></section>
    <section className="section"><div className="container grid grid-2"><form className="card form" aria-label="Donation form" onSubmit={e => e.preventDefault()}><h2>Simple Donation Form</h2><label htmlFor="donorName">Name</label><input id="donorName" className="input" type="text" placeholder="Your name" required value={form.donorName} onChange={e => update('donorName', e.target.value)} /><div className="grid grid-2"><div><label htmlFor="countryCode">Country code</label><input id="countryCode" className="input" type="text" required value={form.countryCode} onChange={e => update('countryCode', e.target.value)} /></div><div><label htmlFor="donorPhone">Phone</label><input id="donorPhone" className="input" type="tel" placeholder="Phone number" required value={form.donorPhone} onChange={e => update('donorPhone', e.target.value)} /></div></div><label htmlFor="donorEmail">Email</label><input id="donorEmail" className="input" type="email" placeholder="you@example.com" required value={form.donorEmail} onChange={e => update('donorEmail', e.target.value)} /><label>Amount</label><div className="donation-amounts">{['10','25','50','100','custom'].map(v => <button key={v} type="button" className={`amount-btn ${activeAmount === v ? 'active' : ''}`} onClick={() => amountClick(v)}>{v === 'custom' ? 'Custom' : `$${v}`}</button>)}</div><input id="donationAmount" className="input" type="number" min="1" value={form.amount} aria-label="Donation amount in USD" onChange={e => update('amount', e.target.value)} /><label>Funding option</label><div className="frequency-options">{['one-time','monthly','yearly'].map(v => <label key={v} className="choice-pill"><input type="radio" name="frequency" value={v} checked={form.frequency === v} onChange={e => update('frequency', e.target.value)} /> {v === 'one-time' ? 'One time' : v[0].toUpperCase() + v.slice(1)}</label>)}</div><label htmlFor="donationPurpose">Purpose</label><select id="donationPurpose" value={form.purpose} onChange={e => update('purpose', e.target.value)}><option>General Fund</option><option>Education</option><option>Healthcare</option><option>Child Welfare</option><option>Emergency Relief</option><option>Bible & Ministry Resources</option><option>Widow and Family Care</option></select><p id="secureNotice" className="small-note">🔒 PayPal processes payment details securely. This website does not store card information.</p><div id="paypal-button-container"></div><p id="donationMessage" role="status">{message}</p></form><div className="card"><h2>Before production</h2><p>Set your PayPal client ID and secret in environment variables.</p><p>One-time payments are production-ready through server-side order creation and capture.</p><p>Monthly/yearly selections are stored with the donor record. For true recurring billing, create PayPal Subscription Plans and add plan IDs.</p></div></div></section>
  </>;
}
