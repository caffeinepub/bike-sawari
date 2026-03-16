import { Button } from "@/components/ui/button";
import { Link, useLocation } from "@tanstack/react-router";
import { Bike, Loader2, LogIn, LogOut } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

export function Navbar() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();
  const location = useLocation();
  const isLoggedIn = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const navLinks = [
    { to: "/", label: "होम / Home" },
    { to: "/my-bookings", label: "मेरी बुकिंग / My Bookings" },
    ...(isAdmin ? [{ to: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-xs">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link
          to="/"
          data-ocid="nav.link"
          className="flex items-center gap-2 font-display text-xl font-bold text-primary"
        >
          <Bike className="w-6 h-6" />
          <span>🚴 Bike Sawari</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              data-ocid="nav.link"
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/70 hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <Button
              variant="outline"
              size="sm"
              onClick={clear}
              data-ocid="nav.button"
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">लॉगआउट / Logout</span>
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="nav.button"
              className="gap-2 bg-primary hover:bg-primary/90"
            >
              {isLoggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">लॉगिन / Login</span>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex gap-1 px-4 pb-2 overflow-x-auto">
        {navLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            data-ocid="nav.link"
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              location.pathname === link.to
                ? "bg-primary text-primary-foreground"
                : "text-foreground/70 hover:text-foreground hover:bg-muted"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
