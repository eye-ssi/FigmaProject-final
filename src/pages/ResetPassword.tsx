import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { JacohLogo } from "@/components/JacohLogo";
import { AuthCardSkeleton } from "@/components/Skeleton";
import {
  SECURITY_QUESTIONS,
  completeSecurityPasswordReset,
  getOrCreateResetChallenge,
  verifySecurityAnswers,
} from "@/lib/authSecurityService";

function formatRemaining(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export default function ResetPassword() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialEmail = searchParams.get("email") || "";

  const [step, setStep] = useState<"email" | "questions" | "password">("email");
  const [email, setEmail] = useState(initialEmail);
  const [questionIds, setQuestionIds] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [verificationToken, setVerificationToken] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isLocked, setIsLocked] = useState(false);

  // If email is pre-filled in URL (e.g. from modal or page refresh), load its persistent 3 questions
  useEffect(() => {
    if (!initialEmail.trim()) return;
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const challenge = await getOrCreateResetChallenge(initialEmail);
        if (!active) return;
        setQuestionIds(challenge.question_ids || [1, 2, 3]);
        setIsLocked(Boolean(challenge.is_locked));
        if (challenge.is_locked) {
          setError(
            `Too many failed attempts. Password reset is locked for 15 minutes (try again in ${formatRemaining(
              challenge.remaining_seconds
            )}).`
          );
        }
        setStep("questions");
      } catch {
        if (active) setError("Unable to load security questions.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialEmail]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    setError("");
    setLoading(true);
    try {
      setSearchParams({ email: trimmed }, { replace: true });
      const challenge = await getOrCreateResetChallenge(trimmed);
      setQuestionIds(challenge.question_ids || [1, 2, 3]);
      setIsLocked(Boolean(challenge.is_locked));
      if (challenge.is_locked) {
        setError(
          `Too many failed attempts. Password reset is locked for 15 minutes (try again in ${formatRemaining(
            challenge.remaining_seconds
          )}).`
        );
      }
      setStep("questions");
    } catch (err: any) {
      setError(err?.message || "Unable to load security questions.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    for (const qId of questionIds) {
      if (!(answers[qId] || "").trim()) {
        setError("Please answer all 3 security questions.");
        return;
      }
    }

    setLoading(true);
    try {
      const res = await verifySecurityAnswers(email, answers);
      if (!res.ok) {
        if (res.is_locked) {
          setIsLocked(true);
          setError(
            `Too many failed attempts. Password reset is locked for 15 minutes (try again in ${formatRemaining(
              res.remaining_seconds || 900
            )}).`
          );
        } else {
          setError(res.error || "One or more answers are incorrect. Please try again.");
        }
        return;
      }

      setVerificationToken(res.verificationToken || "");
      setStep("password");
    } catch (err: any) {
      setError(err?.message || "Unable to verify answers.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await completeSecurityPasswordReset(email, verificationToken, newPassword);
      if (!res.ok) {
        setError(res.error || "Unable to reset password.");
        return;
      }
      navigate("/login", { replace: true });
    } catch (err: any) {
      setError(err?.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl border border-[#EBE5DF] shadow-sm p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <JacohLogo size={36} className="justify-center mb-3" />
            <h1 className="text-2xl font-serif font-bold text-[#221C1A]">
              Reset Password
            </h1>
            <p className="text-stone-500 text-xs mt-1">
              {step === "email" && "Enter your account email to verify your identity."}
              {step === "questions" &&
                "Answer all 3 security questions below to reset your password."}
              {step === "password" &&
                "Enter your new password twice (minimum 8 characters)."}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 mb-5">
              {error}
            </div>
          )}

          {loading && step === "email" && initialEmail ? (
            <AuthCardSkeleton rows={3} />
          ) : step === "email" && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE5DF] text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {loading ? "Loading..." : "Continue"}
              </button>
            </form>
          )}

          {step === "questions" && (
            <form onSubmit={handleQuestionsSubmit} className="space-y-4">
              <div className="rounded-xl bg-[#FAF7F2] border border-[#EBE5DF] px-3.5 py-2 text-xs text-[#6B5D54]">
                Account: <span className="font-semibold text-[#221C1A]">{email}</span>
              </div>

              {questionIds.map((qId, idx) => {
                const q = SECURITY_QUESTIONS.find((item) => item.id === qId);
                if (!q) return null;
                return (
                  <div key={qId}>
                    <label className="block text-[11px] font-semibold text-[#221C1A] mb-1">
                      {idx + 1}. {q.prompt}
                    </label>
                    <input
                      type="text"
                      required
                      disabled={isLocked || loading}
                      value={answers[qId] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [qId]: e.target.value }))
                      }
                      placeholder="Your answer"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE5DF] text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544] disabled:bg-stone-50"
                    />
                  </div>
                );
              })}

              <button
                type="submit"
                disabled={loading || isLocked}
                className="w-full py-3 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {loading ? "Verifying..." : "Verify Answers"}
              </button>
            </form>
          )}

          {step === "password" && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                  New Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE5DF] text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE5DF] text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-stone-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                  className="rounded border-[#EBE5DF]"
                />
                Show passwords
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {loading ? "Updating..." : "Save New Password"}
              </button>
            </form>
          )}

          <p className="text-center text-xs text-stone-500 mt-6">
            Remembered your password?{" "}
            <Link to="/login" className="text-[#B86544] font-semibold hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export { ResetPassword };
