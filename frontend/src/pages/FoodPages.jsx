import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock3, Package, Plus, Trash2, Utensils } from "lucide-react";
import api from "../api";
import StatusBadge from "../components/StatusBadge";
import { Empty } from "./Dashboard";
import { useAuth } from "../context/AuthContext";

export function AddFood() {
  const [form, setForm] = useState({ foodName: "", description: "", quantity: "", expiryAt: "", pickupLocation: "" });
  const [error, setError] = useState(""); const [success, setSuccess] = useState(""); const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => { e.preventDefault(); setError(""); setSuccess(""); setBusy(true); try { await api.post("/food", form); setSuccess("Your food donation has been listed successfully."); setForm({ foodName:"",description:"",quantity:"",expiryAt:"",pickupLocation:"" }); } catch (e) { setError(e.response?.data?.message || "Could not save listing."); } finally { setBusy(false); } };
  return <><div className="page-heading"><div><span className="eyebrow">DONOR WORKSPACE</span><h1>Add food donation</h1><p>Share surplus food with a community that needs it.</p></div></div><div className="form-card"><div className="form-card-title"><div className="stat-icon"><Utensils/></div><div><h3>Food details</h3><p>Provide accurate details so recipients can plan collection.</p></div></div><form className="form-stack" onSubmit={submit}>{error && <div className="alert error">{error}</div>}{success && <div className="alert success">{success}</div>}
    <label>Food name *<input name="foodName" value={form.foodName} onChange={change} placeholder="e.g. Vegetable rice, bread packets" required/></label>
    <label>Description<textarea name="description" value={form.description} onChange={change} rows="3" placeholder="Add ingredients, storage details or other useful information."/></label>
    <div className="two-col"><label>Quantity *<input name="quantity" value={form.quantity} onChange={change} placeholder="e.g. 20 meal boxes" required/></label><label>Use-by / expiry date and time *<input type="datetime-local" name="expiryAt" value={form.expiryAt} onChange={change} min={new Date(Date.now()+60000).toISOString().slice(0,16)} required/></label></div>
    <label>Pickup location *<input name="pickupLocation" value={form.pickupLocation} onChange={change} placeholder="Full pickup address / area" required/></label>
    <div className="form-note">Please list only food that has been stored and handled safely. Enter a realistic expiry time.</div>
    <button className="btn btn-primary" disabled={busy}><Plus size={17}/>{busy ? "Publishing…" : "Publish food listing"}</button></form></div></>;
}
function getFoodImage(foodName = "") {
  const name = foodName.toLowerCase();

  if (name.includes("rice") || name.includes("biryani")) {
    return "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800";
  }

  if (name.includes("bread") || name.includes("bun")) {
    return "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800";
  }

  if (name.includes("pizza")) {
    return "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800";
  }

  if (name.includes("burger")) {
    return "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800";
  }

  if (name.includes("salad") || name.includes("vegetable")) {
    return "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800";
  }
  if (
  name.includes("juice") ||
  name.includes("smoothie") ||
  name.includes("lemonade")
) {
  return "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=800";
}

  return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800";
}

export function FoodList() {
  const { user } = useAuth(); const [items, setItems] = useState([]); const [mine, setMine] = useState(new Set()); const [error, setError] = useState(""); const [message, setMessage] = useState("");
  const load = async () => { try { const [f, r] = await Promise.all([api.get("/food"), api.get("/requests")]); setItems(f.data); setMine(new Set(r.data.map(x => x.listing?._id).filter(Boolean))); } catch(e) { setError(e.response?.data?.message || "Could not load food listings."); } };
  useEffect(() => { load(); }, []);
  const request = async id => { setError(""); setMessage(""); try { await api.post("/requests", { listingId: id }); setMessage("Pickup request sent. The donor will review it."); await load(); } catch(e) { setError(e.response?.data?.message || "Request failed."); } };
  const remove = async id => { if (!confirm("Delete this food listing?")) return; try { await api.delete(`/food/${id}`); await load(); } catch(e) { setError(e.response?.data?.message || "Could not delete listing."); } };
  return <><div className="page-heading"><div><span className="eyebrow">FOOD DISCOVERY</span><h1>{user.role === "donor" ? "My food listings" : "Available food"}</h1><p>{user.role === "donor" ? "Manage the food you have shared." : "Find surplus food available for your community."}</p></div>{user.role === "donor" && <Link to="/add-food" className="btn btn-primary"><Plus size={17}/> Add food</Link>}</div>{error && <div className="alert error">{error}</div>}{message && <div className="alert success">{message}</div>}
    <div className="food-grid">{items.map(item => 
      <article className="food-card" key={item._id}>
<img
  className="food-card-image"
  src={getFoodImage(item.foodName)}
  alt={item.foodName}
  loading="lazy"
/>
<div className="food-card-top">
      <div className="food-thumb large"><Utensils size={23}/></div><StatusBadge status={item.status}/></div><h3>{item.foodName}</h3><p className="food-description">{item.description || "Surplus food shared with the community."}</p><div className="food-meta"><span><Package size={15}/>{item.quantity}</span><span><Clock3 size={15}/>{new Date(item.expiryAt).toLocaleString()}</span><span><MapPin size={15}/>{item.pickupLocation}</span></div><div className="food-card-bottom"><small>Donated by {item.donor?.organization || item.donor?.name || "FoodShare donor"}</small>{user.role === "ngo" && <button className="btn btn-primary btn-small" disabled={item.status !== "available" || mine.has(item._id)} onClick={() => request(item._id)}>{mine.has(item._id) ? "Requested" : "Request pickup"}</button>}{user.role === "donor" && <button className="icon-btn danger-text" onClick={() => remove(item._id)} title="Delete listing"><Trash2 size={17}/></button>}</div></article>)}</div>{items.length === 0 && <Empty text="No food listings are available at the moment."/>}</>;
}
