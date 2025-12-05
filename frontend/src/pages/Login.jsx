import { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await login(email, password);
      nav("/");
    } catch (e) {
      setErr("Email ou mot de passe incorrect.");
    }
  };

  return (
    <section className="auth">
      <form className="auth__card" onSubmit={submit}>
        <h2>Connexion</h2>
        {err && <p className="error">{err}</p>}

        <label>Email</label>
        <input className="input" value={email} onChange={(e)=>setEmail(e.target.value)} />

        <label>Mot de passe</label>
        <input type="password" className="input" value={password} onChange={(e)=>setPassword(e.target.value)} />

        <button className="btn w-100">Se connecter</button>

        <p className="muted">
          Pas de compte ? <NavLink to="/register">Créer un compte</NavLink>
        </p>
      </form>
    </section>
  );
}
