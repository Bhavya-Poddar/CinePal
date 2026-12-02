export function avatarUrl(value) {
  if (!value) return "";
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  const api = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  return `${api.replace(/\/api\/?$/, "")}${value.startsWith("/") ? value : `/${value}`}`;
}
