import React from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { HeartHandshake, LayoutDashboard, LogOut, PlusCircle, Utensils, ClipboardList, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === "donor"
    ? [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { to: "/add-food", label: "Add food", icon: PlusCircle }, { to: "/requests", label: "Pickup requests", icon: ClipboardList }]
    : user?.role === "ngo"
    ? [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { to: "/food", label: "Available food", icon: Utensils }, { to: "/requests", label: "My requests", icon: ClipboardList }]
    : user?.role === "volunteer"
    ? [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { to: "/food", label: "Food listings", icon: Utensils }, { to: "/requests", label: "Pickup tasks", icon: ClipboardList }]
    : [{ to: "/dashboard", label: "Overview", icon: LayoutDashboard }, { to: "/admin/users", label: "Users", icon: Users }, { to: "/admin/listings", label: "Food listings", icon: Utensils }, { to: "/admin/requests", label: "Requests", icon: ClipboardList }];
  const signOut = () => { logout(); navigate("/login"); };
  return <div className="app-shell">
    <aside className="sidebar">
      <Link to="/dashboard" className="brand"><span className="brand-mark"><HeartHandshake size={23}/></span><span>Food<span className="brand-light">Share</span><small>Share food. Spread hope.</small></span></Link>
      <div className="side-label">WORKSPACE</div>
      <nav>{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div><strong>{user?.name}</strong><small>{user?.role}</small></div></div><button className="logout-btn" onClick={signOut}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><span className="eyebrow">FOOD DONATION MANAGEMENT</span><strong>Welcome, {user?.name?.split(" ")[0]}</strong></div><span className="role-pill">{user?.role}</span></header><section className="page-content"><Outlet/></section></main>
  </div>;
}
