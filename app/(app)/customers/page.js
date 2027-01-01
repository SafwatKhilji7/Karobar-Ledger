import { load, rs } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { Table, Input, Msg } from '@/lib/ui';
import { addCustomer, editCustomer } from '../../actions';
export default async function Customers({ searchParams }) {
  await requireUser();
  const { msg } = await searchParams, { customers } = await load();
  return <><h1>Customers</h1><Msg text={msg} />
    <form action={addCustomer} className="card row"><Input label="Name" name="name" /><Input label="Shop" name="shop" /><Input label="Phone" name="phone" type="tel" /><Input label="Area" name="area" /><button>Add customer</button></form>
    <Table head={['Name', 'Shop', 'Phone', 'Area', 'Balance']} rows={customers.map(c => [c.name, c.shop, c.phone, c.area, rs(c.balance)])} />
    <form action={editCustomer} className="card row"><label>Edit customer<select name="customer">{customers.map(c => <option key={String(c._id)} value={String(c._id)}>{c.shop}</option>)}</select></label><Input label="New phone" name="phone" type="tel" /><Input label="New area" name="area" /><button>Update</button></form></>;
}
