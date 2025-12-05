import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <section>
      <h2>Espace Admin</h2>
      <p className="muted">Connecté en tant que : {user?.email}</p>

      <div className="admin-grid">

        <div className="panel">
          <h3>Produits</h3>
          <p>Ajouter / modifier / supprimer les produits.</p>
          <NavLink to="/admin/products" className="btn btn--small">
            Gérer
          </NavLink>
        </div>

        <div className="panel">
          <h3>Utilisateurs</h3>
          <p>Voir les comptes et rôles.</p>
          <NavLink to="/admin/users" className="btn btn--small">
            Gérer
          </NavLink>
        </div>

        <div className="panel">
          <h3>Commandes</h3>
          <p>Suivre les commandes clients.</p>
          <NavLink to="/admin/orders" className="btn btn--small">
            Gérer
          </NavLink>
        </div>

      </div>
    </section>
  );
}
