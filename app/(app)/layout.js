import Nav from '@/lib/nav';
import Icon from '@/lib/icons';
import { requireUser } from '@/lib/auth';
import { logout } from '../actions';
export default async function Shell({ children }) {
  const user = await requireUser();
  const links = [['/', 'Home'], ['/invoice', 'New bill'], ['/ledger', 'Ledger'], ['/products', 'Products'], ['/customers', 'Customers'], ['/help', 'Help'], ...(user.role === 'Owner' ? [['/users', 'Staff']] : [])];
  return <><header>
    <div className="top-brand"><span className="top-logo"><Icon name="store" size={20} /></span><span className="top-title">Karobar <small>Ledger</small></span></div>
    <div className="user-area">
      <div className="user-chip">
        <span className="avatar">{user.name ? user.name.trim()[0].toUpperCase() : 'U'}</span>
        <span className="user-meta"><b>{user.name}</b><small>{user.role}</small></span>
      </div>
      <form action={logout}><button className="logout-btn" title="Logout"><Icon name="logout" size={17} /><span>Logout</span></button></form>
    </div>
  </header>
    <main>{children}</main><Nav links={links} /></>;
}
