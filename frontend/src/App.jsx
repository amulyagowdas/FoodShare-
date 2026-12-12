import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import { Login, Register } from "./pages/AuthPages";
import Dashboard from "./pages/Dashboard";
import { AddFood, FoodList } from "./pages/FoodPages";
import Requests from "./pages/RequestPages";
import { AdminUsers, AdminListings, AdminRequests } from "./pages/AdminPages";

function HomeRedirect() { const { user, loading } = useAuth(); if (loading) return <div className="loading-screen">Loading FoodShare…</div>; return <Navigate to={user ? "/dashboard" : "/login"} replace/>; }
function AppRoutes() {
  return <Routes>
    <Route path="/" element={<HomeRedirect/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route element={<ProtectedRoute><Layout/></ProtectedRoute>}>
      <Route path="/dashboard" element={<Dashboard/>}/>
      <Route path="/food" element={<ProtectedRoute roles={["ngo","volunteer","donor"]}><FoodList/></ProtectedRoute>}/>
      <Route path="/add-food" element={<ProtectedRoute roles={["donor"]}><AddFood/></ProtectedRoute>}/>
      <Route path="/requests" element={<ProtectedRoute roles={["donor","ngo","volunteer"]}><Requests/></ProtectedRoute>}/>
      <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsers/></ProtectedRoute>}/>
      <Route path="/admin/listings" element={<ProtectedRoute roles={["admin"]}><AdminListings/></ProtectedRoute>}/>
      <Route path="/admin/requests" element={<ProtectedRoute roles={["admin"]}><AdminRequests/></ProtectedRoute>}/>
    </Route>
    <Route path="*" element={<HomeRedirect/>}/>
  </Routes>;
}
export default function App() { return <BrowserRouter><AuthProvider><AppRoutes/></AuthProvider></BrowserRouter>; }
