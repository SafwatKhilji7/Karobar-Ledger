import { db } from '@/lib/db';
import { load, rs } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table, Input, Msg } from '@/lib/ui';
import { addProduct, receiveStock, editProduct } from '../../actions';
export default async function Products({ searchParams }) {
  const user = await requireUser(), { msg, q = '', low } = await searchParams, { products } = await load();
  const moves = await (await db()).collection('stockMovements').find().sort({ at: -1 }).limit(30).toArray();
  const names = Object.fromEntries(products.map(p => [String(p._id), p.name]));
  const list = products.filter(p => `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(q.toLowerCase()) && (!low || p.stock <= p.limit));
  return <><h1>Products</h1><Msg text={msg} />
    <form className="card row"><Input label="Search" name="q" defaultValue={q} required={false} placeholder="Name, SKU or category" /><label>Low stock only<input type="checkbox" name="low" value="1" defaultChecked={!!low} /></label><button>Search</button></form>
    <Table head={['Product', 'SKU', 'Category', 'Price', 'Stock']} rows={list.map(p => [p.name, p.sku, p.category, rs(p.price), p.stock + (p.stock <= p.limit ? ' (low)' : '')])} />
    {user.role === 'Owner' && <>
      <form action={addProduct} className="card row"><Input label="Name" name="name" /><Input label="SKU" name="sku" /><Input label="Category" name="category" /><Input label="Price" name="price" type="number" min="0.01" step="0.01" /><Input label="Opening stock" name="stock" type="number" min="0" /><Input label="Low stock limit" name="limit" type="number" min="0" /><button>Add product</button></form>
      <form action={receiveStock} className="card row"><input type="hidden" name="requestId" value={crypto.randomUUID()} /><label>Product<select name="product">{products.map(p => <option key={String(p._id)} value={String(p._id)}>{p.name}</option>)}</select></label><Input label="Quantity" name="qty" type="number" min="1" /><button>Receive</button></form>
      <form action={editProduct} className="card row"><label>Edit product<select name="product">{products.map(p => <option key={String(p._id)} value={String(p._id)}>{p.name}</option>)}</select></label><Input label="New name (optional)" name="name" required={false} /><Input label="New category (optional)" name="category" required={false} /><Input label="New price" name="price" type="number" min="0.01" step="0.01" /><Input label="New low stock limit" name="limit" type="number" min="0" /><button>Update</button></form></>}
    <h2>Stock history (last 30)</h2><Table head={['Date', 'Product', 'Type', 'Qty', 'By']} rows={moves.map(m => [m.at.toLocaleDateString('en-GB', { timeZone: 'Asia/Karachi' }), names[String(m.productId)], m.type, m.qty, m.by])} /></>;
}
