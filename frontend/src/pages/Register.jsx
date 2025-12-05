import { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await register(name, email, password);
      nav("/");
    } catch (e) {
      setErr("Inscription échouée.");
    }
  };

  return (
    <section className="auth">
      <form className="auth__card" onSubmit={submit}>
        <h2>Inscription</h2>
        {err && <p className="error">{err}</p>}

        <label>Nom complet</label>
        <input className="input" value={name} onChange={(e)=>setName(e.target.value)} />

        <label>Email</label>
        <input className="input" value={email} onChange={(e)=>setEmail(e.target.value)} />

        <label>Mot de passe</label>
        <input type="password" className="input" value={password} onChange={(e)=>setPassword(e.target.value)} />

        <button className="btn w-100">Créer le compte</button>

        <p className="muted">
          Déjà inscrit ? <NavLink to="/login">Se connecter</NavLink>
        </p>
      </form>
    </section>
  );
}
