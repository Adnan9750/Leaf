export function isSuperAdmin(user) {
  return Boolean(user?.is_superuser || user?.is_staff || user?.role === "admin");
}

export function isVendor(user) {
  return Boolean(user) && !isSuperAdmin(user);
}

export function getDashboardPath(user) {
  return isSuperAdmin(user) ? "/admin/dashboard" : "/vendor/dashboard";
}
