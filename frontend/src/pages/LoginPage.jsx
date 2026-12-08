import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
const API = import.meta.env.VITE_API_URL;
export default function LoginPage() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const {login}=useAuth(); const navigate=useNavigate();
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{const r=await fetch(`${API}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});const d=await r.json();if(!r.ok)throw new Error(d.message);login(d);navigate(d.customer.role==='agent'?'/agent':'/my-parcels');}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <main className="narrow"><h1>SwiftParcel Login</h1><form onSubmit={submit}><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy}>{busy?'Logging in…':'Login'}</button>{error&&<p className="error">{error}</p>}</form><p>New customer? Register through POST /auth/register using Postman.</p></main>;
}
