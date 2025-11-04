import { http } from "./client";

export async function register({ name, email, password }) {
  const { data } = await http.post("/users", { name, email, password });
  return data;
}

export async function login({ email, password }) {
  const { data } = await http.post("/users/login", { email, password });
  return data; // { token, user }
}

export async function me(token) {
  const { data } = await http.get("/users/me", {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return data;
}
