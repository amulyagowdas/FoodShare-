import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HeartHandshake, Mail, LockKeyhole, UserRound, Building2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => { e.preventDefault(); setError(""); setBusy(true); try { await login(form); navigate("/dashboard"); } catch (err) { setError(err.response?.data?.message || "Unable to sign in."); } finally { setBusy(false); } };
  return <AuthFrame title="Welcome back" subtitle="Sign in to continue making a difference"><form onSubmit={submit} className="form-stack">
    {error && <div className="alert error">{error}</div>}
    <label>Email address<div className="input-wrap"><Mail size={17}/><input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" required/></div></label>
    <label>Password<div className="input-wrap"><LockKeyhole size={17}/><input name="password" type="password" value={form.password} onChange={change} placeholder="Enter your password" required/></div></label>
    <button className="btn btn-primary btn-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    <p className="form-foot">New to FoodShare? <Link to="/register">Create an account</Link></p>
  </form></AuthFrame>;
}

export function Register() {
  const { register } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "donor", organization: "", phone: "", address: "" });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => { e.preventDefault(); setError(""); setBusy(true); try { await register(form); navigate("/dashboard"); } catch (err) { setError(err.response?.data?.message || "Unable to register."); } finally { setBusy(false); } };
  return <AuthFrame title="Create your account" subtitle="Join a community working to reduce food waste"><form onSubmit={submit} className="form-stack">
    {error && <div className="alert error">{error}</div>}
    <div className="two-col"><label>Full name<div className="input-wrap"><UserRound size={17}/><input name="name" value={form.name} onChange={change} placeholder="Your name" required/></div></label><label>Account type<select name="role" value={form.role} onChange={change}><option value="donor">Donor</option><option value="ngo">NGO</option><option value="volunteer">Volunteer</option></select></label></div>
    <label>Email address<div className="input-wrap"><Mail size={17}/><input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" required/></div></label>
    <label>Password<div className="input-wrap"><LockKeyhole size={17}/><input name="password" type="password" minLength="8" value={form.password} onChange={change} placeholder="At least 8 characters" required/></div></label>
    <label>Organization name <span className="muted">(optional)</span><div className="input-wrap"><Building2 size={17}/><input name="organization" value={form.organization} onChange={change} placeholder="Restaurant / NGO name"/></div></label>
    <div className="two-col"><label>Phone <input name="phone" value={form.phone} onChange={change} placeholder="Phone number"/></label><label>Pickup / service address <input name="address" value={form.address} onChange={change} placeholder="Area, city"/></label></div>
    <button className="btn btn-primary btn-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    <p className="form-foot">Already registered? <Link to="/login">Sign in</Link></p>
  </form></AuthFrame>;
}

function AuthFrame({ title, subtitle, children }) {
  return <div className="auth-page"><div className="auth-art"><Link to="/" className="brand brand-white"><span className="brand-mark"><HeartHandshake size={24}/></span><span>FoodShare<small>Share food. Spread hope.</small></span></Link><div className="art-copy"><span className="art-kicker">GOOD FOOD. GOOD PURPOSE.</span><h1>Small acts.<br/>Big impact.</h1><p>Connect surplus food with people and communities who need it most.</p><div className="art-stats"><div><strong>Share</strong><small>surplus food</small></div><div><strong>Connect</strong><small>local communities</small></div><div><strong>Care</strong><small>for our planet</small></div></div></div><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div></div><div className="auth-form-side"><div className="auth-form-box"><div className="mobile-brand"><HeartHandshake/> FoodShare</div><h2>{title}</h2><p className="muted">{subtitle}</p>{children}<p className="copyright">© 2026 FoodShare · Built for a better tomorrow</p></div></div></div>;
}
