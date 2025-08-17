export const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem("adminUser");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
};

export const isLoggedIn = () => !!getCurrentUser();

export const hasRole = (allowedRoles = []) => {
  const user = getCurrentUser();
  if (!user) return false;

  const userRole = (user.role || "").toString().trim();
  if (!userRole) return false;

  if (userRole.toLowerCase() === "admin") return true;

  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) return true;

  const normalizedAllowed = allowedRoles.map((r) =>
    String(r || "").trim().toLowerCase()
  );

  return normalizedAllowed.includes(userRole.toLowerCase());
};
