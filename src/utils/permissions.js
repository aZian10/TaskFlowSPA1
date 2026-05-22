export const ROLES = {
  ADMIN: "ADMIN",
  USER: "USER",
};

export function isAdmin(user) {
  return user?.role === ROLES.ADMIN;
}
