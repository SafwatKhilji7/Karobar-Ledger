import { login } from '../actions';
export default async function Login({ searchParams }) {
  const { msg } = await searchParams;
  return <form action={login} className="login"><h1>Karobar Ledger</h1><div className="card">
    <label>Email<input name="email" type="email" required /></label>
    <label>Password<input name="password" type="password" required /></label>
    <button>Login</button><p className="msg">{msg}</p><p><a href="/register">New staff? Request an account</a></p></div></form>;
}
