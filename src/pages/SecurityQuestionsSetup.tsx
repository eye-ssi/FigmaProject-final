import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { JacohLogo } from "@/components/JacohLogo";
import { useAuth } from "@/context/AuthContext";
import {
  SECURITY_QUESTIONS,
  saveSecurityQuestions,
} from "@/lib/authSecurityService";

export default function SecurityQuestionsSetup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<number, string>>({
    1: "",
    2: "",
    3: "",
    4: "",
    5: "",
  });
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    const errs: Record<number, string> = {};
    for (const q of SECURITY_QUESTIONS) {
      if (!(answers[q.id] || "").trim()) {
        errs[q.id] = "This answer cannot be blank";
      }
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (!user?.email) {
      navigate("/login", { replace: true });
      return;
    }

    setLoading(true);
    try {
      const res = await saveSecurityQuestions(user.email, answers);
      if (!res.ok) {
        setServerError(res.error || "Unable to save security questions.");
        return;
      }
      navigate("/admin/dashboard", { replace: true });
    } catch (err: any) {
      setServerError(err?.message || "Unable to save security questions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl border border-[#EBE5DF] shadow-sm p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <JacohLogo size={36} className="justify-center mb-3" />
            <h1 className="text-2xl font-serif font-bold text-[#221C1A]">
              Set Up Security Questions
            </h1>
            <p className="text-stone-500 text-xs mt-1">
              {user?.name ? `${user.name} (${user.role})` : "Admin & Staff"}: please answer all 5
              questions so you can reset your password if needed.
            </p>
          </div>

          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 mb-5">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {SECURITY_QUESTIONS.map((q) => (
              <div key={q.id}>
                <label className="block text-[11px] font-semibold text-[#221C1A] mb-1">
                  {q.id}. {q.prompt}
                </label>
                <input
                  type="text"
                  required
                  value={answers[q.id] || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAnswers((prev) => ({ ...prev, [q.id]: val }));
                    if (errors[q.id]) {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next[q.id];
                        return next;
                      });
                    }
                  }}
                  placeholder="Your answer"
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544] ${
                    errors[q.id] ? "border-red-500 bg-red-50" : "border-[#EBE5DF]"
                  }`}
                />
                {errors[q.id] && (
                  <p className="text-red-500 text-[10px] mt-1">{errors[q.id]}</p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {loading ? "Saving..." : "Save Security Questions & Continue"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export { SecurityQuestionsSetup };
