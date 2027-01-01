import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { Table, Input, Msg } from '@/lib/ui';
import Icon from '@/lib/icons';
import { addStaff, setStaffStatus } from '../../actions';
const StatusButton = ({ id, status, label, tone = '' }) => <form action={setStaffStatus} className="inline-form"><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} /><button className={`btn-sm ${tone}`}>{label}</button></form>;
export default async function Users({ searchParams }) {
  await requireUser('Owner');
  const { msg } = await searchParams, d = await db();
  const users = await d.collection('users').find().toArray();
  const changes = await d.collection('auditLog').find().sort({ at: -1 }).limit(30).toArray();
  const staff = users.filter(u => u.role === 'Staff'), pending = staff.filter(u => u.status === 'pending');
  return <>
    <div className="page-head"><div><span className="eyebrow">Owner tools</span><h1>Staff</h1><p className="page-sub">Team requests approve karein aur access manage karein.</p></div></div>
    <Msg text={msg} />
    <div className="section-head"><h2>Waiting for approval</h2><span className={`count-pill ${pending.length ? 'warn' : ''}`}>{pending.length}</span></div>
    <Table head={['Name', 'Email', 'Action']} empty="No pending requests" rows={pending.map(u => [u.name, u.email, <div className="row-actions" key="a"><StatusButton id={String(u._id)} status="active" label="Approve" tone="btn-success" /><StatusButton id={String(u._id)} status="rejected" label="Reject" tone="btn-danger" /></div>])} />
    <div className="section-head"><h2>All staff</h2><span className="count-pill">{staff.filter(u => u.status !== 'pending').length}</span></div>
    <Table head={['Name', 'Email', 'Status', 'Action']} empty="No staff added yet" rows={staff.filter(u => u.status !== 'pending').map(u => {
      const on = !u.status || u.status === 'active';
      return [u.name, u.email, <span key="st" className={`badge ${on ? 'paid' : 'overdue'}`}>{on ? 'active' : u.status}</span>, <StatusButton key="s" id={String(u._id)} status={on ? 'inactive' : 'active'} label={on ? 'Make inactive' : 'Activate'} tone={on ? 'btn-ghost' : 'btn-success'} />];
    })} />
    <form action={addStaff} className="card form-card">
      <div className="form-head"><span className="form-icon"><Icon name="plus" size={19} /></span><div><h2>Add staff</h2><p>Naya staff account seedha active banayein.</p></div></div>
      <div className="form-grid">
        <Input label="Name" name="name" /><Input label="Email" name="email" type="email" /><Input label="Password" name="password" type="password" minLength={8} placeholder="At least 8 characters" />
      </div>
      <button className="form-submit"><Icon name="plus" size={17} />Add staff</button>
    </form>
    <div className="section-head"><h2>Change log</h2><span className="count-pill">Last 30</span></div>
    <Table head={['When', 'By', 'Change', 'Details']} rows={changes.map(x => [x.at.toLocaleString('en-GB', { timeZone: 'Asia/Karachi' }), x.by, x.action, <code key="d" className="details-code">{JSON.stringify(x.details)}</code>])} />
  </>;
}
