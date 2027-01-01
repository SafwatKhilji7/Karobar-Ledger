'use client';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { addInvoice } from '../../actions';
import Icon from '@/lib/icons';
const rs = p => 'PKR ' + (p / 100).toLocaleString('en-PK');
function Save() { const { pending } = useFormStatus(); return <button className="btn-save" disabled={pending}>{pending ? 'Saving...' : 'Save invoice'}</button>; }
export default function Cart({ products, customers, requestId, today }) {
  const [rows, setRows] = useState([{ key: 0, id: '', qty: 1 }]);
  const [head, setHead] = useState({ customer: '', due: today, paid: '0', method: 'Cash', reference: '' });
  const field = name => ({ name, value: head[name], onChange: e => setHead({ ...head, [name]: e.target.value }) });
  const change = (key, part) => setRows(rows.map(r => r.key === key ? { ...r, ...part } : r));
  const total = rows.reduce((t, r) => t + (products.find(p => p.id === r.id)?.price || 0) * Number(r.qty || 0), 0);
  const paid = Math.max(0, Math.round(Number(head.paid || 0) * 100) || 0);
  const due = total - paid;
  const addRow = () => setRows([...rows, { key: Date.now() + Math.random(), id: '', qty: 1 }]);
  return <form action={addInvoice} className="bill-form">
    <input type="hidden" name="requestId" value={requestId} />
    <div className="card form-card">
      <div className="form-head"><span className="form-icon"><Icon name="user" size={19} /></span><div><h2>Customer &amp; due date</h2><p>Kis customer ko bill bana rahe hain?</p></div></div>
      <div className="row">
        <label>Customer<select {...field('customer')} required><option value="">Choose customer</option>{customers.map(c => <option key={c.id} value={c.id}>{c.shop}</option>)}</select></label>
        <label>Due date<input type="date" min={today} required {...field('due')} /></label>
      </div>
    </div>
    <div className="card form-card">
      <div className="form-head"><span className="form-icon"><Icon name="box" size={19} /></span><div><h2>Items</h2><p>Products aur quantity add karein.</p></div></div>
      {rows.map((r, i) => {
        const p = products.find(x => x.id === r.id);
        return <div className="line-item" key={r.key}>
          <span className="line-num">{i + 1}</span>
          <label className="grow">Product<select name="product" required value={r.id} onChange={e => change(r.key, { id: e.target.value })}><option value="">Choose product</option>{products.map(x => <option key={x.id} value={x.id}>{x.name} — {rs(x.price)} (stock {x.stock})</option>)}</select></label>
          <label className="qty">Qty<input name="qty" type="number" min="1" max={p?.stock} required value={r.qty} onChange={e => change(r.key, { qty: e.target.value })} /></label>
          {p && <span className="line-total">{rs(p.price * Number(r.qty || 0))}</span>}
          {rows.length > 1 && <button type="button" className="btn-danger btn-icon" aria-label="Remove item" onClick={() => setRows(rows.filter(x => x.key !== r.key))}><Icon name="trash" size={16} /></button>}
        </div>;
      })}
      <button type="button" className="btn-ghost btn-sm add-item" onClick={addRow}><Icon name="plus" size={16} />Add another item</button>
    </div>
    <div className="card form-card">
      <div className="form-head"><span className="form-icon"><Icon name="wallet" size={19} /></span><div><h2>Payment details</h2><p>Poora udhaar ho to Paid now mein 0 rakhein.</p></div></div>
      <div className="row">
        <label>Paid now (0 for credit)<input type="number" min="0" max={total / 100} step="0.01" required {...field('paid')} /></label>
        <label>Method<select {...field('method')}>{['Cash', 'Bank Transfer', 'Easypaisa', 'JazzCash'].map(m => <option key={m}>{m}</option>)}</select></label>
        <label>Reference<input {...field('reference')} placeholder="Optional" /></label>
      </div>
    </div>
    <div className="card bill-summary">
      <div className="summary-lines">
        <div><span>Total</span><b>{rs(total)}</b></div>
        <div><span>Paid now</span><b>{rs(paid)}</b></div>
        <div className={due > 0 ? 'due' : 'ok'}><span>{due > 0 ? 'Udhaar / due' : 'Fully paid'}</span><b>{rs(Math.max(due, 0))}</b></div>
      </div>
      <Save />
    </div>
  </form>;
}
