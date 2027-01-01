import { load, today } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Msg } from '@/lib/ui';
import Cart from './cart';
export default async function Invoice({ searchParams }) {
  await requireUser();
  const { msg } = await searchParams, { products, customers } = await load(), requestId = crypto.randomUUID();
  return <><h1>New bill</h1><Msg text={msg} /><Cart requestId={requestId} today={today()}
    products={products.map(p => ({ id: String(p._id), name: p.name, price: p.price, stock: p.stock }))}
    customers={customers.map(c => ({ id: String(c._id), shop: c.shop }))} /></>;
}
