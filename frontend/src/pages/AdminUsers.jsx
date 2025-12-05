import { useEffect, useState } from "react";
import userService from "../services/userService";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getAll();
      setUsers(data);
    } catch (e) {
      setError("Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = users.filter((u) =>
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const onRoleChange = async (u, newRole) => {
    try {
      await userService.updateRole(u._id, newRole);
      await loadUsers();
    } catch (e) {
      setError("Erreur lors du changement de rôle.");
    }
  };

  const onDelete = async (u) => {
    if (!window.confirm(`Supprimer le compte de ${u.email} ?`)) return;

    try {
      await userService.remove(u._id);
      await loadUsers();
    } catch {
      setError("Impossible de supprimer cet utilisateur.");
    }
  };

  return (
    <section>
      <h2>Gestion des utilisateurs</h2>
      <p className="muted">
        Modifier les rôles, supprimer les comptes, visualiser les utilisateurs.
      </p>

      {error && (
        <div className="panel" style={{ border: "1px solid red", color: "#ffb3b3" }}>
          {error}
        </div>
      )}

      {/* Recherche */}
      <input
        className="input"
        placeholder="Rechercher un utilisateur..."
        style={{ marginTop: "1rem" }}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Tableau */}
      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>Liste des utilisateurs</h3>

        {loading ? (
          <p>Chargement...</p>
        ) : filtered.length === 0 ? (
          <p>Aucun utilisateur trouvé.</p>
        ) : (
          filtered.map((u) => (
            <div
              key={u._id}
              className="table-row"
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr",
                padding: ".5rem",
                background: "rgba(255,255,255,0.03)",
                borderRadius: "8px",
                marginBottom: ".5rem",
                alignItems: "center",
              }}
            >
              <span>{u.email}</span>

              <select
                className="input"
                value={u.role}
                onChange={(e) => onRoleChange(u, e.target.value)}
              >
                <option value="user">Utilisateur</option>
                <option value="admin">Admin</option>
              </select>

              <div style={{ display: "flex", gap: ".5rem" }}>
                <button
                  className="btn btn--danger btn--small"
                  onClick={() => onDelete(u)}
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
