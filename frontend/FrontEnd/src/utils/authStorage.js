export function getAuthItem(key) {
  return localStorage.getItem(key) ?? sessionStorage.getItem(key);
}

export function setAuthSession(token, user, remember = true) {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem("token", token);
  storage.setItem("user", JSON.stringify(user));
}

export function updateStoredUser(user) {
  const storage = sessionStorage.getItem("token") ? sessionStorage : localStorage;
  storage.setItem("user", JSON.stringify(user));
}
