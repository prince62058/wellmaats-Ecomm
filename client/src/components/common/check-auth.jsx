import { Navigate, useLocation } from "react-router-dom";

// Public shop paths — accessible without login
const PUBLIC_SHOP = ["/shop/home", "/shop/listing", "/shop/product", "/shop/search",
                     "/shop/best-sellers", "/shop/offer-zone", "/blogs"];

function CheckAuth({ isAuthenticated, isLoading, user, children }) {
  const location = useLocation();
  const path = location.pathname;

  // Wait for the initial auth check to resolve before deciding to redirect.
  // Otherwise a hard refresh/direct link briefly sees isAuthenticated=false,
  // redirects to /auth/login, and once the real session loads a moment later
  // that stale redirect bounces the user again (e.g. admins end up on
  // /admin/dashboard instead of staying on the shop page they requested).
  if (isLoading) return <>{children}</>;

  // Auth pages → redirect if already logged in
  if (isAuthenticated && (path.includes("/login") || path.includes("/register"))) {
    if (user?.role === "admin") return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/shop/home" replace />;
  }

  // Root → redirect appropriately
  if (path === "/") {
    if (!isAuthenticated) return <Navigate to="/shop/home" replace />;
    if (user?.role === "admin") return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/shop/home" replace />;
  }

  // Admin pages → must be logged in as admin
  if (path.includes("/admin")) {
    if (!isAuthenticated) return <Navigate to="/auth/login" />;
    if (user?.role !== "admin") return <Navigate to="/unauth-page" />;
  }

  // Shop pages — allow browsing without login
  // Only protected shop paths: /shop/account, /shop/checkout, /shop/wishlist, /shop/payment-success
  const protectedShop = ["/shop/account", "/shop/checkout", "/shop/wishlist", "/shop/payment-success"];
  if (!isAuthenticated && protectedShop.some((p) => path.startsWith(p))) {
    return <Navigate to="/auth/login" />;
  }

  // Admins can visit shop pages to preview the store

  return <>{children}</>;
}

export default CheckAuth;
