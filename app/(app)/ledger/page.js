import { load, rs } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table, Input, Method, Msg } from '@/lib/ui';
import Print from '@/lib/print';
import { addPayment } from '../../actions';
export default async function Ledger({ searchParams }) {
  await requireUser();
  const { msg, c } = await searchParams, { customers, invoices, payments } = await load();
  const cust = customers.find(x => String(x._id) === c) || customers[0];
  if (!cust) return <><h1>Ledger</h1><p>Add a customer first.</p></>;
  const id = String(cust._id), mine = x => String(x.customerId) === id;
  let balance = 0;
  const rows = [...invoices.filter(mine).map(i => [i.date, i.number, i.total, 0]), ...payments.filter(mine).map(p => [p.date, `${p.method} ${p.reference}`, 0, p.amount])]
    .sort((a, b) => a[0].localeCompare(b[0])).map(([d, t, bill, paid]) => { balance += bill - paid; return [d, t, bill ? rs(bill) : '', paid ? rs(paid) : '', rs(balance)]; });
  return <><h1>Ledger</h1><Msg text={msg} />
    <form className="card row noprint"><label>Customer<select name="c" key={id} defaultValue={id}>{customers.map(x => <option key={String(x._id)} value={String(x._id)}>{x.shop}</option>)}</select></label><button>Show</button><Print /></form>
    <h2>{cust.shop}: Balance {rs(cust.balance)}</h2><Table head={['Date', 'Detail', 'Bill', 'Payment', 'Balance']} rows={rows} />
    {cust.balance > 0 && <form action={addPayment} className="card row noprint"><input type="hidden" name="requestId" value={crypto.randomUUID()} /><label>Invoice<select name="invoice">{invoices.filter(i => mine(i) && i.total > i.paid).map(i => <option key={String(i._id)} value={String(i._id)}>{i.number}, due {rs(i.total - i.paid)}</option>)}</select></label><Input label="Payment (PKR)" name="amount" type="number" min="0.01" step="0.01" /><Method /><Input label="Reference" name="reference" required={false} /><button>Record</button></form>}</>;
}
