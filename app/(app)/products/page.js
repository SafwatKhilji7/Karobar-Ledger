import { db } from '@/lib/db';
import { load, rs } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table, Input, Msg } from '@/lib/ui';
import Icon from '@/lib/icons';
import { addProduct, receiveStock, editProduct } from '../../actions';
export default async function Products({ searchParams }) {
  const user = await requireUser(), { msg, q = '', low } = await searchParams, { products } = await load();
  const moves = await (await db()).collection('stockMovements').find().sort({ at: -1 }).limit(30).toArray();
  const names = Object.fromEntries(products.map(p => [String(p._id), p.name]));
  const list = products.filter(p => `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(q.toLowerCase()) && (!low || p.stock <= p.limit));
  return <>
    <div className="page-head"><div><span className="eyebrow">Inventory</span><h1>Products</h1><p className="page-sub">Stock, prices aur low-stock alerts manage karein.</p></div></div>
    <Msg text={msg} />
    <form className="card toolbar-card">
      <label>Search<input name="q" defaultValue={q} required={false} placeholder="Name, SKU or category" /></label>
      <label className="check-label"><input type="checkbox" name="low" value="1" defaultChecked={!!low} /><span>Low stock only</span></label>
      <button><Icon name="search" size={17} />Search</button>
    </form>
    <div className="section-head"><h2>Product list</h2><span className="count-pill">{list.length}</span></div>
    <Table head={['Product', 'SKU', 'Category', 'Price', 'Stock']} rows={list.map(p => [
      p.name, p.sku, p.category, rs(p.price),
      <span key="st" className={p.stock <= p.limit ? (p.stock === 0 ? 'stock-zero' : 'stock-low') : 'stock-ok'}>{p.stock}{p.stock <= p.limit ? ' · low' : ''}</span>
    ])} empty="No products found" />
    {user.role === 'Owner' && <>
      <div className="section-head"><h2>Manage inventory</h2></div>
      <div className="tools-grid">
        <form action={addProduct} className="card form-card">
          <div className="form-head"><span className="form-icon"><Icon name="plus" size={19} /></span><div><h3>Add product</h3><p>Naya product aur opening stock.</p></div></div>
          <div className="form-grid">
            <Input label="Name" name="name" /><Input label="SKU" name="sku" /><Input label="Category" name="category" />
            <Input label="Price (PKR)" name="price" type="number" min="0.01" step="0.01" />
            <Input label="Opening stock" name="stock" type="number" min="0" /><Input label="Low stock limit" name="limit" type="number" min="0" />
          </div>
          <button className="form-submit"><Icon name="plus" size={17} />Add product</button>
        </form>
        <form action={receiveStock} className="card form-card">
          <input type="hidden" name="requestId" value={crypto.randomUUID()} />
          <div className="form-head"><span className="form-icon"><Icon name="truck" size={19} /></span><div><h3>Receive stock</h3><p>Naya maal stock mein add karein.</p></div></div>
          <div className="form-grid">
            <label>Product<select name="product">{products.map(p => <option key={String(p._id)} value={String(p._id)}>{p.name}</option>)}</select></label>
            <Input label="Quantity" name="qty" type="number" min="1" />
          </div>
          <button className="form-submit"><Icon name="truck" size={17} />Receive</button>
        </form>
        <form action={editProduct} className="card form-card">
          <div className="form-head"><span className="form-icon"><Icon name="edit" size={19} /></span><div><h3>Edit product</h3><p>Price, limit ya details update karein.</p></div></div>
          <div className="form-grid">
            <label>Product<select name="product">{products.map(p => <option key={String(p._id)} value={String(p._id)}>{p.name}</option>)}</select></label>
            <Input label="New name (optional)" name="name" required={false} />
            <Input label="New category (optional)" name="category" required={false} />
            <Input label="New price" name="price" type="number" min="0.01" step="0.01" />
            <Input label="New low stock limit" name="limit" type="number" min="0" />
          </div>
          <button className="form-submit"><Icon name="edit" size={17} />Update</button>
        </form>
      </div>
    </>}
    <div className="section-head"><h2>Stock history</h2><span className="count-pill">Last 30</span></div>
    <Table head={['Date', 'Product', 'Type', 'Qty', 'By']} rows={moves.map(m => [m.at.toLocaleDateString('en-GB', { timeZone: 'Asia/Karachi' }), names[String(m.productId)], m.type, m.qty, m.by])} />
  </>;
}
