import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="nav">
      <div className="nav__brand">
        <NavLink to="/" className="nav__logo">EcoCart</NavLink>
      </div>

      <nav className="nav__links">
        <NavLink to="/" end>Accueil</NavLink>
        <NavLink to="/catalog">Catalogue</NavLink>
        <NavLink to="/assistant">Assistant IA</NavLink>

        {user && <NavLink to="/cart">Panier</NavLink>}
        {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
      </nav>

      <div className="nav__actions">
        {!user ? (
          <>
            <NavLink to="/login" className="btn btn--ghost">Connexion</NavLink>
            <NavLink to="/register" className="btn">Inscription</NavLink>
          </>
        ) : (
          <>
            <span className="nav__user">Salut, {user.name}</span>
            <button onClick={logout} className="btn btn--danger">Déconnexion</button>
          </>
        )}
      </div>
    </header>
  );
}
