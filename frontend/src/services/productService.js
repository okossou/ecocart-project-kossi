import api from "./api";

// Lister tous les produits
const getAll = async () => {
  const { data } = await api.get("/products");
  return data;
};

// Ajouter un produit
const create = async (payload) => {
  const { data } = await api.post("/products", payload);
  return data;
};

// Modifier un produit
const update = async (id, payload) => {
  const { data } = await api.put(`/products/${id}`, payload);
  return data;
};

// Supprimer un produit
const remove = async (id) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};

export default {
  getAll,
  create,
  update,
  remove,
};
