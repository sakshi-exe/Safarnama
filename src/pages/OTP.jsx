import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { BrandLogo, Button } from "../components/ui/Primitives";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export default function OTP() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";
  const otpType = location.state?.type || "email";
  const redirectTo = location.state?.redirectTo || "/personalize";

  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);

  const inputsRef = useRef([]);

  const handleChange = (index, value) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    const token = digits.join("");
    if (token.length < 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    if (!isSupabaseConfigured || !supabase || !email) {
      setError("Missing email context or Supabase configuration. Please sign in again.");
      return;
    }

    setLoading(true);
    try {
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        email,
        token,
        type: otpType,
      });

      if (verifyErr) {
        setError(verifyErr.message);
      } else {
        navigate(redirectTo, { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    if (!supabase || !email) return;

    const { error: resendErr } =
      otpType === "signup"
        ? await supabase.auth.resend({ type: "signup", email })
        : await supabase.auth.signInWithOtp({ email });

    if (resendErr) {
      setError(resendErr.message);
    } else {
      setResent(true);
      setTimeout(() => setResent(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-center items-center p-6">
      <div className="mb-8">
        <Link to="/">
          <BrandLogo />
        </Link>
      </div>

      <Motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl border border-ivory-stone shadow-editorial p-8 sm:p-10 text-center"
      >
        <div className="w-14 h-14 rounded-2xl bg-forest-tint text-forest flex items-center justify-center mx-auto mb-5">
          <ShieldCheck className="w-7 h-7" />
        </div>

        <h1 className="font-serif text-3xl font-bold text-charcoal mb-2">Verify your email OTP</h1>
        <p className="text-sm text-muted mb-8">
          Enter the 6-digit code sent to{" "}
          <span className="font-semibold text-charcoal">{email || "your email"}</span>
        </p>

        <form onSubmit={handleVerify}>
          <div className="flex justify-center gap-2 sm:gap-2.5 mb-6">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <input
                key={index}
                ref={(el) => {
                  inputsRef.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digits[index]}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                aria-label={`OTP digit ${index + 1}`}
                className="w-11 h-13 sm:w-12 sm:h-14 text-center font-serif text-xl sm:text-2xl font-bold rounded-xl bg-ivory border-2 border-ivory-stone text-charcoal outline-none focus:border-forest focus:bg-white transition"
              />
            ))}
          </div>

          {error && (
            <p className="text-xs font-medium text-sunset-dark bg-sunset-tint px-3.5 py-2.5 rounded-xl mb-5">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
            size="lg"
            iconRight={<ArrowRight className="w-4 h-4" />}
          >
            {loading ? "Verifying..." : "Verify & Continue"}
          </Button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          className="text-xs font-semibold text-muted hover:text-forest mt-6 transition"
        >
          {resent ? "New verification code sent!" : "Didn't receive a code? Resend"}
        </button>
      </Motion.div>
    </div>
  );
}
