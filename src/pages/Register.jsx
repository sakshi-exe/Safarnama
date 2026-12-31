import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { ArrowRight, Mail, Lock, User, MapPin, Sparkles, CheckCircle2 } from "lucide-react";
import { BrandLogo, Button } from "../components/ui/Primitives";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { useSafarnama } from "../context/SafarnamaContext";

export default function Register() {
  const navigate = useNavigate();
  const { loginUser } = useSafarnama();

  const [form, setForm] = useState({
    name: "",
    email: "",
    city: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.includes("@")) {
      setError("Please enter your full name and a valid email address.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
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
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.name.trim(),
            city: form.city.trim() || "Mumbai",
          },
          emailRedirectTo: `${window.location.origin}/personalize`,
        },
      });

      if (signUpErr) {
        setError(signUpErr.message);
        return;
      }

      if (data?.session) {
        navigate("/personalize", { replace: true });
      } else {
        setVerificationSent(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory grid lg:grid-cols-12">
      {/* Left Photography */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-forest text-ivory p-12 flex-col justify-between">
        <img
          src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1600&auto=format&fit=crop"
          alt="Emerald rice terraces in Bali"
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
            <Sparkles className="w-3.5 h-3.5 text-sunset" /> Begin Your Story
          </span>
          <h2 className="font-serif text-4xl font-bold leading-tight">
            One account for every destination, route, and memory.
          </h2>
          <p className="text-ivory/80 text-sm mt-4 leading-relaxed">
            Personalize your travel style once and let Safarnama tailor every itinerary, stay, and
            packing list to match.
          </p>
        </div>
      </div>

      {/* Right Form */}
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

          {verificationSent ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-forest-tint text-forest flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h1 className="font-serif text-3xl font-bold text-charcoal">
                Confirm your email
              </h1>
              <p className="text-sm text-muted leading-relaxed">
                We sent a verification link and code to{" "}
                <span className="font-semibold text-charcoal">{form.email}</span>. Click the link
                in your inbox or enter the verification code below.
              </p>
              <Button
                className="w-full"
                onClick={() =>
                  navigate("/otp", {
                    state: { email: form.email.trim(), type: "signup", redirectTo: "/personalize" },
                  })
                }
                iconRight={<ArrowRight className="w-4 h-4" />}
              >
                Enter Email Verification Code
              </Button>
              <Link
                to="/login"
                className="block text-xs font-semibold text-forest hover:text-sunset mt-2"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-serif text-3xl font-bold text-charcoal">Create your account</h1>
              <p className="text-sm text-muted mt-1.5 mb-7">
                Set up your traveler profile with email verification.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Full Name
                  </label>
                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                    <User className="w-4 h-4 text-forest shrink-0" />
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Aarav Mehta"
                      className="w-full bg-transparent text-sm font-medium outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Email Address
                  </label>
                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                    <Mail className="w-4 h-4 text-forest shrink-0" />
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@domain.com"
                      className="w-full bg-transparent text-sm font-medium outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Home City
                  </label>
                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                    <MapPin className="w-4 h-4 text-forest shrink-0" />
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Mumbai, Bengaluru..."
                      className="w-full bg-transparent text-sm font-medium outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Password
                  </label>
                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                    <Lock className="w-4 h-4 text-forest shrink-0" />
                    <input
                      type="password"
                      required
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="At least 6 characters"
                      className="w-full bg-transparent text-sm font-medium outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-xs font-medium text-sunset-dark bg-sunset-tint px-3.5 py-2.5 rounded-xl">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2"
                  size="lg"
                  iconRight={<ArrowRight className="w-4 h-4" />}
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </Button>
              </form>

              <p className="text-center text-sm text-muted mt-7">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-forest hover:text-sunset transition">
                  Sign in
                </Link>
              </p>

              {!isSupabaseConfigured && (
                <div className="mt-6 pt-5 border-t border-ivory-stone text-center">
                  <p className="text-[11px] text-muted mb-2.5">
                    Local preview without Supabase env keys:
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      loginUser({
                        name: form.name.trim() || "Aarav Mehta",
                        email: form.email.trim() || "demo@safarnama.travel",
                        city: form.city.trim() || "Mumbai",
                      });
                      navigate("/personalize", { replace: true });
                    }}
                  >
                    Continue in Local Demo Mode
                  </Button>
                </div>
              )}
            </>
          )}
        </Motion.div>
      </div>
    </div>
  );
}
