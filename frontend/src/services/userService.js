import api from "./api";

// Récupérer tous les utilisateurs
const getAll = async () => {
  const { data } = await api.get("/users");
  return data;
};

// Changer rôle (admin / user)
const updateRole = async (id, role) => {
  const { data } = await api.put(`/users/${id}/role`, { role });
  return data;
};

// Supprimer un utilisateur
const remove = async (id) => {
  const { data } = await api.delete(`/users/${id}`);
  return data;
};

export default {
  getAll,
  updateRole,
  remove,
};
