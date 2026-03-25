import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import FluidBackground from "./components/FluidBackground";
import Footer from "./components/Footer";
import { fetchWithAuth, getBackendUrl } from "./lib/api";

type RequireAuthProps = {
  children: JSX.Element;
};

export function RequireAuth({ children }: RequireAuthProps) {
  const location = useLocation();
  const token = typeof window !== "undefined" ? localStorage.getItem("remiro_token") : null;

  // Validate token when accessing a protected route (e.g. expired after 7d → 401 → clear & redirect)
  useEffect(() => {
    if (!token) return;
    fetchWithAuth(`${getBackendUrl()}/api/auth/me`).catch(() => {
      // 401 already handled by fetchWithAuth (clear + redirect)
    });
  }, [token]);

  if (!token) {
    return <Navigate to="/register" replace state={{ from: location }} />;
  }

  return children;
}

export function RemiroLayout() {
  const location = useLocation();
  const isChatRoute = location.pathname === "/chat" || location.pathname.startsWith("/chat/");

  // The copied `remiro-ai` chat UI manages its own full-screen layout/background.
  // Returning only the outlet prevents Remiro shell (Navbar/Footer/Background) from interfering.
  if (isChatRoute) {
    return <Outlet />;
  }

  const hideNavbar =
    location.pathname === "/register" ||
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname.startsWith("/builder") ||
    location.pathname.startsWith("/artboard");

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen text-text-sec selection:bg-dawn/30 selection:text-phoenix bg-base-bg font-body">
      <FluidBackground />
      {!hideNavbar && <Navbar />}

      <Outlet />

      <Footer />
    </div>
  );
}