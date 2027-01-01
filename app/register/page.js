import { register } from '../actions';
import Icon from '@/lib/icons';
export default async function Register({ searchParams }) {
  const { msg } = await searchParams;
  return <div className="auth-page">
    <div className="auth-card">
      <div className="auth-brand"><span className="auth-logo"><Icon name="store" size={26} /></span><div><span className="auth-name">Karobar Ledger</span><span className="auth-tag">Join your shop team.</span></div></div>
      <form action={register} className="auth-form">
        <h2>Request a staff account</h2>
        <p className="auth-sub">Owner approve karega, phir aap login kar sakenge.</p>
        <label>Name<div className="input-icon"><Icon name="user" size={18} /><input name="name" placeholder="Your full name" autoComplete="name" required /></div></label>
        <label>Email<div className="input-icon"><Icon name="mail" size={18} /><input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></div></label>
        <label>Password<div className="input-icon"><Icon name="lock" size={18} /><input name="password" type="password" placeholder="At least 8 characters" minLength={8} autoComplete="new-password" required /></div></label>
        <button className="btn-primary">Send request <Icon name="arrow" size={17} /></button>
        <p className="msg">{msg}</p>
        <p className="auth-alt"><a href="/login">← Back to login</a></p>
      </form>
    </div>
    <p className="auth-note">Karobar Ledger · Simple shop accounting</p>
  </div>;
}
