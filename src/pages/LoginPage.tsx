import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { authApi } from "../api/services";
import { setSession } from "../store/authSlice";
import { useAppDispatch } from "../store";

export function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({ email: "", password: "" });

  const mutation = useMutation({
    mutationFn: () => authApi.login(form),
    onSuccess: (data) => {
      dispatch(setSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user
      }));
      toast.success("Welcome back");
      navigate("/");
    },
    onError: () => toast.error("Login failed")
  });

  return (
    <section className="auth-shell">
      <div className="auth-card">
        <span className="eyebrow">Client access</span>
        <h1>Login</h1>
        <input placeholder="Email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
        <input type="password" placeholder="Password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
        <button className="primary-button wide" onClick={() => mutation.mutate()}>Sign In</button>
        <p className="auth-switch">No account yet? <Link to="/register">Create one</Link></p>
        <p className="muted">Demo client: `client@perfumeshop.com` / `Client123!`</p>
      </div>
    </section>
  );
}
