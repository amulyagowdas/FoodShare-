import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Utensils, ClipboardList, Clock3, CheckCircle2, Plus, ArrowUpRight, PackageCheck } from "lucide-react";
import api from "../api";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth(); const [foods, setFoods] = useState([]); const [requests, setRequests] = useState([]); 
  const [error, setError] = useState("");
  const refresh = async () => { try { const [f, r] = await Promise.all([api.get("/food"), api.get("/requests")]); setFoods(f.data); setRequests(r.data); } catch (e) { setError(e.response?.data?.message || "Could not load dashboard."); } };
  useEffect(() => { refresh(); }, []);
  const admin = user.role === "admin";
  const cards = admin ? [] : user.role === "donor"
    ? [{ label: "My food listings", value: foods.length, icon: Utensils }, { label: "Pickup requests", value: requests.length, icon: ClipboardList }, { label: "Awaiting approval", value: requests.filter(x => x.status === "pending").length, icon: Clock3 }, { label: "Completed", value: requests.filter(x => x.status === "delivered").length, icon: CheckCircle2 }]
    : user.role === "ngo"
    ? [{ label: "Available food", value: foods.filter(x => x.status === "available").length, icon: Utensils }, { label: "My requests", value: requests.length, icon: ClipboardList }, { label: "Pending", value: requests.filter(x => x.status === "pending").length, icon: Clock3 }, { label: "Delivered", value: requests.filter(x => x.status === "delivered").length, icon: CheckCircle2 }]
    : [{ label: "Pickup opportunities", value: requests.filter(x => x.status === "approved" && !x.volunteer).length, icon: Utensils }, { label: "My pickups", value: requests.filter(x => String(x.volunteer?._id || x.volunteer) === user.id).length, icon: ClipboardList }, { label: "Collected", value: requests.filter(x => x.status === "collected").length, icon: PackageCheck }, { label: "Delivered", value: requests.filter(x => x.status === "delivered").length, icon: CheckCircle2 }];
  const title = { donor: "Donor dashboard", ngo: "NGO dashboard", volunteer: "Volunteer dashboard", admin: "Admin overview" }[user.role];
  return <><div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>{title}</h1><p>Here’s what’s happening with your food donations.</p></div>{user.role === "donor" && <Link to="/add-food" className="btn btn-primary"><Plus size={17}/> Add food</Link>}{user.role === "ngo" && <Link to="/food" className="btn btn-primary">Browse food <ArrowUpRight size={17}/></Link>}</div>
    <div className="dashboard-hero">
  <div className="dashboard-hero-content">
    <span>GOOD FOOD. BETTER TOMORROW.</span>
    <h2>Together, we make every meal count.</h2>
    <p>Share more. Waste less. Help more communities.</p>
  </div>
</div>
    {error && <div className="alert error">{error}</div>}
    {admin ? <AdminSummary/> : <><div className="stats-grid">{cards.map(({ label, value, icon: Icon }) => <div className="stat-card" key={label}><div className="stat-icon"><Icon size={20}/></div><span>{label}</span><strong>{value}</strong></div>)}</div><div className="content-card"><div className="card-heading"><div><h3>{user.role === "donor" ? "Recent food listings" : user.role === "ngo" ? "Recent requests" : "Approved pickup tasks"}</h3><p>Your latest activity on FoodShare</p></div><Link to={user.role === "donor" ? "/food" : "/requests"}>
  View all <ArrowUpRight size={15}/>
</Link></div>
    {user.role === "donor" ? foods.slice(0,5).map(f => <div className="list-row" key={f._id}><div className="food-thumb"><Utensils size={18}/></div><div className="row-main"><strong>{f.foodName}</strong><small>{f.quantity} · {f.pickupLocation}</small></div><StatusBadge status={f.status}/></div>)
    : requests.slice(0,5).map(r => <div className="list-row" key={r._id}><div className="food-thumb"><ClipboardList size={18}/></div><div className="row-main"><strong>{r.listing?.foodName || "Food request"}</strong><small>{r.listing?.pickupLocation || "Pickup details"} · {r.ngo?.organization || r.ngo?.name || ""}</small></div><StatusBadge status={r.status}/></div>)}
    {(user.role === "donor" ? foods.length : requests.length) === 0 && <Empty text="No activity yet. Your next step can make a difference!"/>}</div></>}
  </>;
}
function AdminSummary() {
  const [stats, setStats] = useState({ users: 0, listings: 0, requests: 0, pending: 0 });
  useEffect(() => { api.get("/admin/overview").then(r => setStats(r.data)).catch(() => {}); }, []);
  return <><div className="stats-grid">{[{label:"Registered users",value:stats.users,icon:ClipboardList},{label:"Food listings",value:stats.listings,icon:Utensils},{label:"Pickup requests",value:stats.requests,icon:PackageCheck},{label:"Pending approvals",value:stats.pending,icon:Clock3}].map(({label,value,icon:Icon})=><div className="stat-card" key={label}><div className="stat-icon"><Icon size={20}/></div><span>{label}</span><strong>{value}</strong></div>)}</div><div className="content-card"><div className="card-heading"><div><h3>Platform administration</h3><p>Monitor FoodShare activity and accounts.</p></div></div><div className="admin-shortcuts"><Link to="/admin/users">Manage users <ArrowUpRight size={16}/></Link><Link to="/admin/listings">Review food listings <ArrowUpRight size={16}/></Link><Link to="/admin/requests">Review pickup requests <ArrowUpRight size={16}/></Link></div></div></>;
}
export function Empty({ text }) { return <div className="empty-state"><div className="empty-icon"><Utensils size={22}/></div><strong>Nothing to show yet</strong><p>{text}</p></div>; }
