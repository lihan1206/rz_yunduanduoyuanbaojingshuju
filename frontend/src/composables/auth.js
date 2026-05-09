const AUTH_KEY = "alarm-admin-user";

export const getCurrentUser = () => {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    localStorage.removeItem(AUTH_KEY);
    return null;
  }
};

export const isAuthenticated = () => Boolean(getCurrentUser());

export const setCurrentUser = (user) => {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
};

export const clearCurrentUser = () => {
  localStorage.removeItem(AUTH_KEY);
};
