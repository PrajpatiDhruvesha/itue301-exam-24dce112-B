import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
const API=import.meta.env.VITE_API_URL;
export default function MyParcelsPage(){
 const {token,logout}=useAuth();const [parcels,setParcels]=useState([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [filter,setFilter]=useState('All');const navigate=useNavigate();
 useEffect(()=>{let active=true;(async()=>{try{const r=await fetch(`${API}/parcels/my`,{headers:{Authorization:`Bearer ${token}`}});if(r.status===401){logout();navigate('/');return;}if(!r.ok)throw new Error();const d=await r.json();if(active)setParcels(d.parcels||[]);}catch{if(active)setError('Unable to load your parcels. Please try again.');}finally{if(active)setLoading(false);}})();return()=>{active=false;};},[token,logout,navigate]);
 async function cancel(trackingId){const p=parcels.find(x=>x.trackingId===trackingId);if(!p)return;try{const r=await fetch(`${API}/parcels/${p._id}/cancel`,{method:'PATCH',headers:{Authorization:`Bearer ${token}`}});const d=await r.json();if(!r.ok)throw new Error(d.message);setParcels(old=>old.map(x=>x._id===p._id?d.parcel:x));}catch(e){setError(e.message||'Unable to cancel parcel');}}
 const shown=useMemo(()=>filter==='All'?parcels:parcels.filter(p=>p.status===filter),[parcels,filter]);
 return <main><h1>My Parcels</h1><label className="filter">Filter status <select value={filter} onChange={e=>setFilter(e.target.value)}>{['All','booked','in-transit','out-for-delivery','delivered','cancelled'].map(x=><option key={x}>{x}</option>)}</select></label>{loading?<p>Loading parcels…</p>:error?<p className="error">{error}</p>:shown.length?<section className="cards">{shown.map(p=><ParcelCard key={p._id} trackingId={p.trackingId} destinationCity={p.destinationCity} weightKg={p.weightKg} serviceType={p.serviceType} status={p.status} charge={p.charge} onCancel={cancel}/>)}</section>:<p>No parcels found.</p>}</main>;
}
