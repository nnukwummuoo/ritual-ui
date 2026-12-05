// Returns { Authorization: "Bearer <token>" } using the login saved in localStorage
export function getAuthHeaders(): Record<string, string> {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem("login") : null;
    if (raw) {
      const d = JSON.parse(raw);
      const token = d?.accesstoken || d?.user?.accesstoken || "";
      if (token) return { Authorization: `Bearer ${token}` };
    }
  } catch {}
  return {};
}