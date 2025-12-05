import api from "./api";

const create = (payload) => api.post("/orders", payload);
const getMine = () => api.get("/orders/my");
const getAll = () => api.get("/orders"); // admin
const updateStatus = (id, status) =>
  api.put(`/orders/${id}/status`, { status });

export default {
  create,
  getMine,
  getAll,
  updateStatus,
};
