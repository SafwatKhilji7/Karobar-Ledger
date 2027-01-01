import { load, rs } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table, Input, Method, Msg } from '@/lib/ui';
import Print from '@/lib/print';
import Icon from '@/lib/icons';
import { addPayment } from '../../actions';
export default async function Ledger({ searchParams }) {
  await requireUser();
  const { msg, c } = await searchParams, { customers, invoices, payments } = await load();
  const cust = customers.find(x => String(x._id) === c) || customers[0];
  if (!cust) return <>
    <div className="page-head"><div><span className="eyebrow">Customer accounts</span><h1>Ledger</h1></div></div>
    <div className="card empty-state"><Icon name="users" size={28} /><h3>No customers yet</h3><p>Ledger dekhne ke liye pehle Customers page se customer add karein.</p></div>
  </>;
  const id = String(cust._id), mine = x => String(x.customerId) === id;
  let balance = 0;
  const rows = [...invoices.filter(mine).map(i => [i.date, i.number, i.total, 0]), ...payments.filter(mine).map(p => [p.date, `${p.method} ${p.reference}`, 0, p.amount])]
    .sort((a, b) => a[0].localeCompare(b[0])).map(([d, t, bill, paid]) => { balance += bill - paid; return [d, t, bill ? rs(bill) : '', paid ? rs(paid) : '', rs(balance)]; });
  return <>
    <div className="page-head"><div><span className="eyebrow">Customer accounts</span><h1>Ledger</h1><p className="page-sub">Udhaar, payments aur customer statement ek jagah.</p></div></div>
    <Msg text={msg} />
    <form className="card toolbar-card noprint">
      <label>Customer<select name="c" key={id} defaultValue={id}>{customers.map(x => <option key={String(x._id)} value={String(x._id)}>{x.shop}</option>)}</select></label>
      <button><Icon name="search" size={17} />Show</button>
      <Print />
    </form>
    <div className={`balance-card ${cust.balance > 0 ? 'has-due' : 'clear'}`}>
      <div className="balance-who">
        <span className="balance-avatar">{cust.shop ? cust.shop.trim()[0].toUpperCase() : 'C'}</span>
        <div><small>Customer</small><h2>{cust.shop}</h2><p>{cust.name}{cust.phone ? ` · ${cust.phone}` : ''}{cust.area ? ` · ${cust.area}` : ''}</p></div>
      </div>
      <div className="balance-amount"><small>Outstanding balance</small><strong>{rs(cust.balance)}</strong></div>
    </div>
    <div className="section-head"><h2>Statement</h2><span className="count-pill">{rows.length} entries</span></div>
    <Table head={['Date', 'Detail', 'Bill', 'Payment', 'Balance']} rows={rows} empty="No transactions yet" />
    {cust.balance > 0 && <form action={addPayment} className="card form-card noprint">
      <input type="hidden" name="requestId" value={crypto.randomUUID()} />
      <div className="form-head"><span className="form-icon"><Icon name="wallet" size={19} /></span><div><h2>Record payment</h2><p>Customer se wasooli darj karein.</p></div></div>
      <div className="row">
        <label>Invoice<select name="invoice">{invoices.filter(i => mine(i) && i.total > i.paid).map(i => <option key={String(i._id)} value={String(i._id)}>{i.number}, due {rs(i.total - i.paid)}</option>)}</select></label>
        <Input label="Payment (PKR)" name="amount" type="number" min="0.01" step="0.01" />
        <Method />
        <Input label="Reference" name="reference" required={false} placeholder="Optional" />
        <button><Icon name="wallet" size={17} />Record</button>
      </div>
    </form>}
  </>;
}
