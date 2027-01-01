import { register } from '../actions';
export default async function Register({ searchParams }) {
  const { msg } = await searchParams;
  return <form action={register} className="login"><h1>Request a staff account</h1><div className="card">
    <label>Name<input name="name" required /></label>
    <label>Email<input name="email" type="email" required /></label>
    <label>Password<input name="password" type="password" minLength={8} required /></label>
    <button>Send request</button><p className="msg">{msg}</p><p><a href="/login">Back to login</a></p></div></form>;
}
