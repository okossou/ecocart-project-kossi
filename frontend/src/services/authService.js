import api from "./api";

const KEY = "ecocart_auth";

const login = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  return data; // { token, user }
};

const register = async (name, email, password) => {
  const { data } = await api.post("/auth/register", { name, email, password });
  return data;
};

const storeAuth = (payload) => localStorage.setItem(KEY, JSON.stringify(payload));
const getStoredAuth = () => JSON.parse(localStorage.getItem(KEY));
const clearAuth = () => localStorage.removeItem(KEY);

export default { login, register, storeAuth, getStoredAuth, clearAuth };
