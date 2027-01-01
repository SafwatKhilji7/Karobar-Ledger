import { notFound } from 'next/navigation';
import Link from 'next/link';
import { load, rs, status } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table, Msg } from '@/lib/ui';
import Print from '@/lib/print';
import Icon from '@/lib/icons';
export default async function View({ params, searchParams }) {
  await requireUser();
  const { id } = await params, { msg } = await searchParams;
  const i = (await load()).invoices.find(x => String(x._id) === id);
  if (!i) notFound();
  const due = i.total - i.paid;
  return <>
    <Msg text={msg} />
    <div className="page-head noprint"><div><Link href="/" className="back-link"><Icon name="arrow" size={15} />Back to home</Link></div></div>
    <div className="card receipt">
      <div className="receipt-head">
        <div><span className="receipt-brand">Karobar Ledger</span><h1>Invoice {i.number}</h1></div>
        <span className={`badge ${status(i)}`}>{status(i)}</span>
      </div>
      <div className="receipt-meta">
        <div><small>Customer</small><b>{i.customer.shop}</b><span>{i.customer.name} · {i.customer.phone}</span></div>
        <div><small>Invoice date</small><b>{i.date}</b><span>Issued by {i.by}</span></div>
        <div><small>Due date</small><b>{i.due}</b><span>{due > 0 ? 'Payment pending' : 'Paid in full'}</span></div>
      </div>
      <Table head={['Product', 'Qty', 'Price', 'Total']} rows={i.items.map(x => [x.name, x.qty, rs(x.price), rs(x.price * x.qty)])} />
      <div className="receipt-totals">
        <div><span>Total</span><b>{rs(i.total)}</b></div>
        <div><span>Paid</span><b>{rs(i.paid)}</b></div>
        <div className={due > 0 ? 'due' : 'paid'}><span>Due</span><b>{rs(due)}</b></div>
      </div>
      <p className="noprint receipt-actions"><Print label="Print invoice" /></p>
    </div>
  </>;
}
