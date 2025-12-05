import { NavLink } from "react-router-dom";

export default function Home() {
  return (
    <section className="hero">
      <div className="hero__content">
        <h1>Bienvenue sur EcoCart 🌿</h1>
        <p>
          Achète mieux, consomme responsable, et trouve des produits éco-friendly
          facilement.
        </p>
        <div className="hero__actions">
          <NavLink to="/catalog" className="btn">Explorer le catalogue</NavLink>
          <NavLink to="/assistant" className="btn btn--ghost">Parler à l’assistant IA</NavLink>
        </div>
      </div>
      <div className="hero__panel">
        <h3>✅ Simple</h3>
        <p>Catalogue clair, panier rapide.</p>
        <h3>🔐 Sécurisé</h3>
        <p>Connexion, rôles, admin.</p>
        <h3>🤖 Assistant</h3>
        <p>Pose ta question sur EcoCart.</p>
      </div>
    </section>
  );
}
