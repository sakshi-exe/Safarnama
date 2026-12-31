import { Navigate, useLocation } from "react-router-dom";
import { useSafarnama } from "../context/SafarnamaContext";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { Compass } from "lucide-react";

export default function ProtectedRoute({ children }) {
  const { user, authLoading } = useSafarnama();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="flex items-center gap-3 text-forest font-medium text-sm">
          <Compass className="w-5 h-5 animate-spin" /> Checking session...
        </div>
      </div>
    );
  }

  // Enforce login whenever Supabase Auth is configured (or when user isn't authenticated)
  if (isSupabaseConfigured && !user.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!user.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
