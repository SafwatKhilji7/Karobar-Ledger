import { notFound } from 'next/navigation';
import { load, rs } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table, Msg } from '@/lib/ui';
import Print from '@/lib/print';
export default async function View({ params, searchParams }) {
  await requireUser();
  const { id } = await params, { msg } = await searchParams;
  const i = (await load()).invoices.find(x => String(x._id) === id);
  if (!i) notFound();
  return <><Msg text={msg} /><h1>Karobar Ledger: {i.number}</h1>
    <p>{i.customer.shop}, {i.customer.name}, {i.customer.phone}<br />Date {i.date}, due {i.due}</p>
    <Table head={['Product', 'Qty', 'Price', 'Total']} rows={i.items.map(x => [x.name, x.qty, rs(x.price), rs(x.price * x.qty)])} />
    <h2>Total {rs(i.total)}, paid {rs(i.paid)}, due {rs(i.total - i.paid)}</h2><p className="noprint"><Print label="Print invoice" /></p></>;
}
