import React from "react";
import { useEffect, useState } from "react";
import { Check, X, MapPin, UserRound, ClipboardList } from "lucide-react";
import api from "../api";
import StatusBadge from "../components/StatusBadge";
import { Empty } from "./Dashboard";
import { useAuth } from "../context/AuthContext";

export default function Requests() {
  const { user } = useAuth(); const [items, setItems] = useState([]); const [error, setError] = useState(""); const [message, setMessage] = useState("");
  const load = () => api.get("/requests").then(r => setItems(r.data)).catch(e => setError(e.response?.data?.message || "Could not load requests."));
  useEffect(() => { load(); }, []);
  const act = async (id, endpoint, body, success) => { setError(""); setMessage(""); try { const { data } = await api.patch(`/requests/${id}/${endpoint}`, body); setMessage(data.message || success); await load(); } catch(e) { setError(e.response?.data?.message || "Action failed."); } };
  const donor = user.role === "donor", volunteer = user.role === "volunteer", ngo = user.role === "ngo";
  return <><div className="page-heading"><div><span className="eyebrow">DONATION WORKFLOW</span><h1>{donor ? "Pickup requests" : volunteer ? "Pickup tasks" : "My food requests"}</h1><p>{donor ? "Review requests and approve the right collection." : volunteer ? "Claim approved pickups and update their progress." : "Follow the status of food donations you requested."}</p></div></div>{error && <div className="alert error">{error}</div>}{message && <div className="alert success">{message}</div>}
    <div className="content-card request-list">{items.map(r => <article className="request-card" key={r._id}><div className="request-head"><div className="food-thumb"><ClipboardList size={19}/></div><div className="row-main"><strong>{r.listing?.foodName || "Food listing"}</strong><small>{r.listing?.quantity || ""} · Requested {new Date(r.createdAt).toLocaleDateString()}</small></div><StatusBadge status={r.status}/></div><div className="request-details"><span><UserRound size={15}/> NGO: {r.ngo?.organization || r.ngo?.name || "—"}</span><span><MapPin size={15}/>{r.listing?.pickupLocation || "Pickup location unavailable"}</span>{r.message && <p>Note: {r.message}</p>}{r.volunteer && <span><UserRound size={15}/> Volunteer: {r.volunteer.name || "Assigned"}</span>}</div>
      <div className="request-actions">
        {donor && r.status === "pending" && <><button className="btn btn-primary btn-small" onClick={() => act(r._id,"decision",{decision:"approved"})}><Check size={15}/> Approve</button><button className="btn btn-outline btn-small" onClick={() => act(r._id,"decision",{decision:"rejected"})}><X size={15}/> Reject</button></>}
        {volunteer && r.status === "approved" && !r.volunteer && <button className="btn btn-primary btn-small" onClick={() => act(r._id,"claim",{},"Pickup claimed.")}>Claim pickup</button>}
        {volunteer && r.volunteer && String(r.volunteer._id) === user.id && r.status === "approved" && <button className="btn btn-primary btn-small" onClick={() => act(r._id,"progress",{status:"collected"})}>Mark collected</button>}
        {volunteer && r.volunteer && String(r.volunteer._id) === user.id && r.status === "collected" && <button className="btn btn-primary btn-small" onClick={() => act(r._id,"progress",{status:"delivered"})}>Mark delivered</button>}
        {ngo && r.status === "pending" && <span className="muted small-note">Waiting for donor approval</span>}
      </div></article>)}{items.length === 0 && <Empty text="No pickup requests yet."/>}</div>
  </>;
}
