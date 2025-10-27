import api from "@/lib/api";
import { v4 as uuidv4 } from "uuid";

export async function getCurrentUser() {
  try {
    const res = await api.users.getCurrentUser();
    if (res.data) return res.data;
  } catch (error) {
  }

  const cachedEmail = localStorage.getItem("email");
  const cachedUser = localStorage.getItem("user");

  if (cachedUser) {
    return { user_id: cachedUser, email: cachedEmail || null, guest: true };
  }

  const deviceId = uuidv4();
  localStorage.setItem("user", deviceId);

  return { user_id: deviceId, email: null, guest: true };
}

export async function logout() {
  try {
    await api.auth.logout(); // clears cookie on server
    window.location.href = "/auth/login";
  } catch (error) {
    console.error("Logout failed:", error);
  }
}
