import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { ArrowRight, Mail, Lock, Sparkles, KeyRound, CheckCircle2 } from "lucide-react";
import { BrandLogo, Button } from "../components/ui/Primitives";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { useSafarnama } from "../context/SafarnamaContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser } = useSafarnama();
  const redirectTo = location.state?.from || "/my-trips";

  const [method, setMethod] = useState("password"); // "password" | "otp" | "reset"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(
        "Supabase Auth is not configured in this environment yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY."
      );
      return;
    }

    setLoading(true);
    try {
      if (method === "password") {
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          setLoading(false);
          return;
        }

        const { error: authErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (authErr) {
          setError(authErr.message);
        } else {
          navigate(redirectTo, { replace: true });
        }
      } else if (method === "otp") {
        const { error: otpErr } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            shouldCreateUser: true,
            emailRedirectTo: `${window.location.origin}/my-trips`,
          },
        });

        if (otpErr) {
          setError(otpErr.message);
        } else {
          navigate("/otp", { state: { email: email.trim(), redirectTo } });
        }
      } else if (method === "reset") {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/profile`,
        });

        if (resetErr) {
          setError(resetErr.message);
        } else {
          setInfo("Password reset instructions have been sent to your email.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory grid lg:grid-cols-12">
      {/* Left Editorial Photography */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-forest text-ivory p-12 flex-col justify-between">
        <img
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600&auto=format&fit=crop"
          alt="Alpine lake at dawn"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102D26]/90 via-[#173F35]/40 to-black/30" />

        <div className="relative z-10">
          <Link to="/">
            <BrandLogo light />
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-sage mb-3">
            <Sparkles className="w-3.5 h-3.5 text-sunset" /> Welcome Back
          </span>
          <h2 className="font-serif text-4xl font-bold leading-tight">
            Pick up right where your last itinerary left off.
          </h2>
          <p className="text-ivory/80 text-sm mt-4 leading-relaxed">
            Sign in with Supabase Auth to sync saved itineraries, bookmarks, and Gemini AI trips
            across devices.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <Motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl border border-ivory-stone shadow-editorial p-8 sm:p-10"
        >
          <div className="lg:hidden mb-6">
            <Link to="/">
              <BrandLogo />
            </Link>
          </div>

          <h1 className="font-serif text-3xl font-bold text-charcoal">Sign in to Safarnama</h1>
          <p className="text-sm text-muted mt-1.5 mb-7">
            Use your email password or request a 6-digit email OTP.
          </p>

          {/* Toggle Method */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-ivory-warm border border-ivory-stone mb-6">
            {[
              { id: "password", label: "Password" },
              { id: "otp", label: "Email OTP" },
              { id: "reset", label: "Reset" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMethod(item.id);
                  setError("");
                  setInfo("");
                }}
                className={`py-2 rounded-full text-xs font-semibold transition ${
                  method === item.id ? "bg-forest text-ivory shadow-sm" : "text-muted"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                Email Address
              </label>
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                <Mail className="w-4 h-4 text-forest shrink-0" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full bg-transparent text-sm font-medium outline-none"
                />
              </div>
            </div>

            {method === "password" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Password
                </label>
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                  <Lock className="w-4 h-4 text-forest shrink-0" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-sm font-medium outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs font-medium text-sunset-dark bg-sunset-tint px-3.5 py-2.5 rounded-xl">
                {error}
              </p>
            )}

            {info && (
              <p className="text-xs font-medium text-forest bg-forest-tint px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> {info}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full"
              size="lg"
              iconRight={
                method === "reset" ? (
                  <KeyRound className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )
              }
            >
              {loading
                ? "Processing..."
                : method === "otp"
                ? "Send Email OTP"
                : method === "reset"
                ? "Send Reset Link"
                : "Sign In"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted mt-7">
            New to Safarnama?{" "}
            <Link to="/register" className="font-semibold text-forest hover:text-sunset transition">
              Create an account
            </Link>
          </p>

          {!isSupabaseConfigured && (
            <div className="mt-6 pt-5 border-t border-ivory-stone text-center">
              <p className="text-[11px] text-muted mb-2.5">
                Running locally without Supabase env keys? Explore with local persistence:
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => {
                  loginUser({
                    name: "Aarav Mehta",
                    email: "demo@safarnama.travel",
                    city: "Mumbai",
                  });
                  navigate(redirectTo, { replace: true });
                }}
              >
                Continue in Local Demo Mode
              </Button>
            </div>
          )}
        </Motion.div>
      </div>
    </div>
  );
}
