import React from "react";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../api";
import StatusBadge from "../components/StatusBadge";
import { Empty } from "./Dashboard";

export function AdminUsers() {
  const [items,setItems] = useState([]); const [error,setError] = useState("");
  const load = () => api.get("/admin/users").then(r=>setItems(r.data)).catch(e=>setError(e.response?.data?.message || "Could not load users."));
  useEffect(()=>{load();},[]);
  const remove = async id => { if(!confirm("Delete this user account?")) return; try { await api.delete(`/admin/users/${id}`); load(); } catch(e){setError(e.response?.data?.message || "Could not delete user.");} };
  return <AdminTable title="User management" subtitle="View registered FoodShare accounts." error={error}><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Organization</th><th>Joined</th><th></th></tr></thead><tbody>{items.map(u=><tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td><span className="role-pill">{u.role}</span></td><td>{u.organization || "—"}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td><td>{u.role!=="admin" && <button className="icon-btn danger-text" onClick={()=>remove(u._id)}><Trash2 size={16}/></button>}</td></tr>)}</tbody></table>{items.length===0 && <Empty text="No user accounts found."/>}</AdminTable>;
}
export function AdminListings() {
  const [items,setItems] = useState([]); const [error,setError] = useState("");
  useEffect(()=>{api.get("/admin/listings").then(r=>setItems(r.data)).catch(e=>setError(e.response?.data?.message || "Could not load listings."));},[]);
  return <AdminTable title="Food listings" subtitle="Monitor donations posted on the platform." error={error}><table><thead><tr><th>Food</th><th>Donor</th><th>Quantity</th><th>Expiry</th><th>Status</th></tr></thead><tbody>{items.map(x=><tr key={x._id}><td>{x.foodName}</td><td>{x.donor?.name || "—"}</td><td>{x.quantity}</td><td>{new Date(x.expiryAt).toLocaleString()}</td><td><StatusBadge status={x.status}/></td></tr>)}</tbody></table>{items.length===0 && <Empty text="No food listings found."/>}</AdminTable>;
}
export function AdminRequests() {
  const [items,setItems] = useState([]); const [error,setError] = useState("");
  useEffect(()=>{api.get("/admin/requests").then(r=>setItems(r.data)).catch(e=>setError(e.response?.data?.message || "Could not load requests."));},[]);
  return <AdminTable title="Pickup requests" subtitle="Monitor request approvals and delivery progress." error={error}><table><thead><tr><th>Food</th><th>NGO</th><th>Volunteer</th><th>Status</th><th>Requested</th></tr></thead><tbody>{items.map(x=><tr key={x._id}><td>{x.listing?.foodName || "—"}</td><td>{x.ngo?.name || "—"}</td><td>{x.volunteer?.name || "Unassigned"}</td><td><StatusBadge status={x.status}/></td><td>{new Date(x.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table>{items.length===0 && <Empty text="No pickup requests found."/>}</AdminTable>;
}
function AdminTable({title,subtitle,error,children}) { return <><div className="page-heading"><div><span className="eyebrow">ADMINISTRATION</span><h1>{title}</h1><p>{subtitle}</p></div></div>{error && <div className="alert error">{error}</div>}<div className="content-card table-wrap">{children}</div></>; }
