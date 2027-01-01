'use client';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { addInvoice } from '../../actions';
const rs = p => 'PKR ' + (p / 100).toLocaleString('en-PK');
function Save() { const { pending } = useFormStatus(); return <button disabled={pending}>{pending ? 'Saving...' : 'Save invoice'}</button>; }
export default function Cart({ products, customers, requestId, today }) {
  const [rows, setRows] = useState([{ key: 0, id: '', qty: 1 }]);
  const [head, setHead] = useState({ customer: '', due: today, paid: '0', method: 'Cash', reference: '' });
  const field = name => ({ name, value: head[name], onChange: e => setHead({ ...head, [name]: e.target.value }) });
  const change = (key, part) => setRows(rows.map(r => r.key === key ? { ...r, ...part } : r));
  const total = rows.reduce((t, r) => t + (products.find(p => p.id === r.id)?.price || 0) * Number(r.qty), 0);
  const due = total - Math.round(Number(head.paid) * 100);
  return <form action={addInvoice}>
    <input type="hidden" name="requestId" value={requestId} />
    <div className="card row"><label>Customer<select {...field('customer')} required><option value="">Choose</option>{customers.map(c => <option key={c.id} value={c.id}>{c.shop}</option>)}</select></label><label>Due date<input type="date" min={today} required {...field('due')} /></label></div>
    <div className="card">{rows.map(r => <div className="row" key={r.key}>
      <label>Product<select name="product" required value={r.id} onChange={e => change(r.key, { id: e.target.value })}><option value="">Choose</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}, {rs(p.price)} (stock {p.stock})</option>)}</select></label>
      <label>Qty<input name="qty" type="number" min="1" max={products.find(p => p.id === r.id)?.stock} required value={r.qty} onChange={e => change(r.key, { qty: e.target.value })} /></label>
      {rows.length > 1 && <button type="button" onClick={() => setRows(rows.filter(x => x.key !== r.key))}>Remove</button>}</div>)}
      <p><button type="button" onClick={() => setRows([...rows, { key: Date.now(), id: '', qty: 1 }])}>Add item</button></p></div>
    <div className="card row"><label>Paid now (0 for credit)<input type="number" min="0" max={total / 100} step="0.01" required {...field('paid')} /></label><label>Method<select {...field('method')}>{['Cash', 'Bank Transfer', 'Easypaisa', 'JazzCash'].map(m => <option key={m}>{m}</option>)}</select></label><label>Reference<input {...field('reference')} /></label></div>
    <div className="card"><b>Total {rs(total)}, due {rs(due)}</b><p><Save /></p></div></form>;
}
