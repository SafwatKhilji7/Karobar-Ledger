import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { Table, Input, Msg } from '@/lib/ui';
import { addStaff, setStaffStatus } from '../../actions';
const StatusButton = ({ id, status, label }) => <form action={setStaffStatus}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} /><button>{label}</button></form>;
export default async function Users({ searchParams }) {
  await requireUser('Owner');
  const { msg } = await searchParams, d = await db();
  const users = await d.collection('users').find().toArray();
  const changes = await d.collection('auditLog').find().sort({ at: -1 }).limit(30).toArray();
  const staff = users.filter(u => u.role === 'Staff'), pending = staff.filter(u => u.status === 'pending');
  return <><h1>Staff</h1><Msg text={msg} />
    <h2>Waiting for approval</h2><Table head={['Name', 'Email', 'Action']} empty="No requests" rows={pending.map(u => [u.name, u.email, <div className="row" key="a"><StatusButton id={String(u._id)} status="active" label="Approve" /><StatusButton id={String(u._id)} status="rejected" label="Reject" /></div>])} />
    <h2>All staff</h2><Table head={['Name', 'Email', 'Status', 'Action']} rows={staff.filter(u => u.status !== 'pending').map(u => { const on = !u.status || u.status === 'active'; return [u.name, u.email, on ? 'active' : u.status, <StatusButton key="s" id={String(u._id)} status={on ? 'inactive' : 'active'} label={on ? 'Make inactive' : 'Activate'} />]; })} />
    <form action={addStaff} className="card row"><Input label="Name" name="name" /><Input label="Email" name="email" type="email" /><Input label="Password" name="password" type="password" minLength={8} /><button>Add staff</button></form>
    <h2>Change log (last 30)</h2><Table head={['When', 'By', 'Change', 'Details']} rows={changes.map(x => [x.at.toLocaleString('en-GB', { timeZone: 'Asia/Karachi' }), x.by, x.action, JSON.stringify(x.details)])} /></>;
}
