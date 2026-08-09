import api from "./api";

// Decode the payload of a JWT without any extra dependency.
function decodeJwt(token) {
  try {
    const base64Payload = token.split(".")[1];
    const payload = atob(base64Payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return !!localStorage.getItem("token");
}

// Call once after login: figures out who just logged in and caches
// { id, username, role } in localStorage under "user".
export async function loadAndStoreCurrentUser() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const payload = decodeJwt(token);
  const userId = payload?.user_id;
  if (!userId) return null;

  const res = await api.get(`users/${userId}/`);
  const user = {
    id: res.data.id,
    username: res.data.username,
    role: res.data.role,
  };

  localStorage.setItem("user", JSON.stringify(user));
  return user;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh");
  localStorage.removeItem("user");
}