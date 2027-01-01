import { login } from '../actions';
import Icon from '@/lib/icons';
export default async function Login({ searchParams }) {
  const { msg } = await searchParams;
  return <div className="auth-page">
    <div className="auth-card">
      <div className="auth-brand"><span className="auth-logo"><Icon name="store" size={26} /></span><div><span className="auth-name">Karobar Ledger</span><span className="auth-tag">Sales, stock aur udhaar — sab ek jagah.</span></div></div>
      <form action={login} className="auth-form">
        <h2>Welcome back</h2>
        <p className="auth-sub">Apne shop account mein login karein.</p>
        <label>Email<div className="input-icon"><Icon name="mail" size={18} /><input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></div></label>
        <label>Password<div className="input-icon"><Icon name="lock" size={18} /><input name="password" type="password" placeholder="••••••••" autoComplete="current-password" required /></div></label>
        <button className="btn-primary">Login <Icon name="arrow" size={17} /></button>
        <p className="msg">{msg}</p>
        <p className="auth-alt">New staff? <a href="/register">Request an account</a></p>
      </form>
    </div>
    <p className="auth-note">Karobar Ledger · Simple shop accounting</p>
  </div>;
}
