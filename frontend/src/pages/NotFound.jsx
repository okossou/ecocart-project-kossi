import { NavLink } from "react-router-dom";

export default function NotFound() {
  return (
    <section style={{ textAlign: "center", padding: "3rem" }}>
      <h2>404 — Page introuvable</h2>
      <p className="muted">Retour à l’accueil.</p>
      <NavLink to="/" className="btn">Accueil</NavLink>
    </section>
  );
}
