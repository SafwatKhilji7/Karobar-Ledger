import { load, rs } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table, Input, Msg } from '@/lib/ui';
import Icon from '@/lib/icons';
import { addCustomer, editCustomer } from '../../actions';
export default async function Customers({ searchParams }) {
  await requireUser();
  const { msg } = await searchParams, { customers } = await load();
  return <>
    <div className="page-head"><div><span className="eyebrow">Customers</span><h1>Customers</h1><p className="page-sub">Dukaandaar aur unka udhaar ka record.</p></div></div>
    <Msg text={msg} />
    <form action={addCustomer} className="card form-card">
      <div className="form-head"><span className="form-icon"><Icon name="plus" size={19} /></span><div><h2>Add customer</h2><p>Naya customer add karein.</p></div></div>
      <div className="form-grid">
        <Input label="Name" name="name" /><Input label="Shop" name="shop" /><Input label="Phone" name="phone" type="tel" /><Input label="Area" name="area" />
      </div>
      <button className="form-submit"><Icon name="plus" size={17} />Add customer</button>
    </form>
    <div className="section-head"><h2>All customers</h2><span className="count-pill">{customers.length}</span></div>
    <Table head={['Name', 'Shop', 'Phone', 'Area', 'Balance']} rows={customers.map(c => [c.name, c.shop, c.phone, c.area, <span key="b" className={c.balance > 0 ? 'balance-due' : 'balance-clear'}>{rs(c.balance)}</span>])} empty="No customers yet" />
    <form action={editCustomer} className="card form-card">
      <div className="form-head"><span className="form-icon"><Icon name="edit" size={19} /></span><div><h2>Edit customer</h2><p>Phone ya area update karein.</p></div></div>
      <div className="row">
        <label>Customer<select name="customer">{customers.map(c => <option key={String(c._id)} value={String(c._id)}>{c.shop}</option>)}</select></label>
        <Input label="New phone" name="phone" type="tel" /><Input label="New area" name="area" />
        <button><Icon name="edit" size={17} />Update</button>
      </div>
    </form>
  </>;
}
