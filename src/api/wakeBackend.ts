const API_URL = import.meta.env.VITE_API_URL;

export function wakeBackend() {
  if (!API_URL) return;

  fetch(`${API_URL}/health`, {
    method: "GET",
    cache: "no-store",
  }).catch(() => {
    // Silently handle backend startup delays.
  });
}