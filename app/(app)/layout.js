import Nav from '@/lib/nav';
import { requireUser } from '@/lib/auth';
import { logout } from '../actions';
export default async function Shell({ children }) {
  const user = await requireUser();
  const links = [['/', 'Home'], ['/invoice', 'New bill'], ['/ledger', 'Ledger'], ['/products', 'Products'], ['/customers', 'Customers'], ['/help', 'Help'], ...(user.role === 'Owner' ? [['/users', 'Staff']] : [])];
  return <><header><b>Karobar Ledger</b><form action={logout}><button>Logout ({user.name})</button></form></header>
    <main>{children}</main><Nav links={links} /></>;
}
