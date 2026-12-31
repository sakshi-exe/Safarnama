import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Menu, X, Compass, User, Sparkles, LogOut } from "lucide-react";
import { BrandLogo, Button } from "./ui/Primitives";
import { useSafarnama } from "../context/SafarnamaContext";

export default function Navbar({ transparentOnTop = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logoutUser } = useSafarnama();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isTransparent = transparentOnTop && !scrolled && !mobileOpen;

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/explore", label: "Explore Destinations" },
    { to: "/planner", label: "AI Trip Planner" },
    { to: "/my-trips", label: "My Trips" },
    { to: "/about", label: "About" },
  ];

  const isActive = (path) => {
    if (path === "/" && (location.pathname === "/" || location.pathname === "/home")) {
      return true;
    }
    return location.pathname === path;
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isTransparent
          ? "bg-gradient-to-b from-black/55 to-transparent border-b border-white/10"
          : "bg-ivory/95 backdrop-blur-md border-b border-ivory-stone shadow-soft"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[74px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" aria-label="Safarnama Home" className="shrink-0">
          <BrandLogo light={isTransparent} />
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  isTransparent
                    ? active
                      ? "text-white bg-white/15"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                    : active
                    ? "text-forest bg-forest-tint font-semibold"
                    : "text-charcoal/75 hover:text-forest hover:bg-ivory-warm"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {user.isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium transition border ${
                  isTransparent
                    ? "border-white/25 text-white hover:bg-white/10"
                    : "border-ivory-stone bg-white text-charcoal hover:border-forest/30"
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-forest text-ivory text-xs font-bold flex items-center justify-center">
                  {user.name?.[0]?.toUpperCase() || "S"}
                </span>
                <span className="max-w-[100px] truncate">{user.name?.split(" ")[0]}</span>
              </Link>
              <button
                onClick={logoutUser}
                title="Sign out"
                aria-label="Sign out"
                className={`p-2 rounded-full transition ${
                  isTransparent
                    ? "text-white/80 hover:bg-white/10"
                    : "text-muted hover:text-charcoal hover:bg-ivory-warm"
                }`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                isTransparent
                  ? "text-white/90 hover:text-white hover:bg-white/10"
                  : "text-charcoal hover:text-forest hover:bg-ivory-warm"
              }`}
            >
              Login / Sign Up
            </Link>
          )}

          <Button
            size="sm"
            variant={isTransparent ? "accent" : "primary"}
            onClick={() => navigate("/planner")}
            iconRight={<Sparkles className="w-3.5 h-3.5" />}
          >
            Plan Your Trip
          </Button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className={`lg:hidden p-2.5 rounded-xl transition ${
            isTransparent
              ? "text-white hover:bg-white/15"
              : "text-charcoal hover:bg-ivory-warm"
          }`}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden bg-ivory border-b border-ivory-stone overflow-hidden shadow-editorial">
            <div className="px-5 py-5 space-y-1.5">
              {navLinks.map((link) => {
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition ${
                      active
                        ? "bg-forest-tint text-forest font-semibold"
                        : "text-charcoal hover:bg-ivory-warm"
                    }`}
                  >
                    {link.label}
                    {active && <span className="w-2 h-2 rounded-full bg-sunset" />}
                  </Link>
                );
              })}

              <div className="pt-3 mt-3 border-t border-ivory-stone flex flex-col gap-2.5">
                {user.isAuthenticated ? (
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white border border-ivory-stone text-sm font-medium text-charcoal"
                  >
                    <User className="w-4 h-4 text-forest" />
                    My Profile ({user.name})
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center px-4 py-3 rounded-xl bg-white border border-ivory-stone text-sm font-semibold text-charcoal"
                  >
                    Login / Sign Up
                  </Link>
                )}
                <Button
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate("/planner");
                  }}
                  iconRight={<Compass className="w-4 h-4" />}
                >
                  Plan Your Trip
                </Button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
