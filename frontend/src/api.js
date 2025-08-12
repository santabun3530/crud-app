import axios from "axios";

const NODE_BACKEND = "http://localhost:5000";
const PYTHON_BACKEND = "http://localhost:8000";

export const createUser = (user) => axios.post(`${NODE_BACKEND}/users`, user);

export const getItems = () => axios.get(`${PYTHON_BACKEND}/items`);

export const createItem = (item) => axios.post(`${PYTHON_BACKEND}/items`, item);

export const updateItem = (id, item) =>
  axios.put(`${PYTHON_BACKEND}/items/${id}`, item);

export const deleteItem = (id) =>
  axios.delete(`${PYTHON_BACKEND}/items/${id}`);
