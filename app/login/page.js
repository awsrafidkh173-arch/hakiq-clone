"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useLang } from "../../lib/i18n";
import { createClient } from "../../lib/supabaseClient";

function LoginContent() {
  const { t, lang, setLang } = useLang();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";

  const [step, setStep] = useState(1); // 1 = code, 2 = account
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("signup"); // signup | login
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  async function handleVerifyCode(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // The code is validated server-side via an RPC function so the rules
    // (expiry, usage limits) never live in client code. See sql/functions.sql.
    const { data, error: rpcError } = await supabase.rpc("check_activation_code", {
      p_code: code.trim(),
    });

    setLoading(false);

    if (rpcError || !data?.valid) {
      setError(
        lang === "ar"
          ? "الرمز غير صالح أو منتهي الصلاحية."
          : "That code is invalid or expired."
      );
      return;
    }

    setStep(2);
  }

  async function handleAuth(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const authFn =
      mode === "signup"
        ? supabase.auth.signUp({ email, password })
        : supabase.auth.signInWithPassword({ email, password });

    const { data, error: authError } = await authFn;

    if (authError) {
      setLoading(false);
      setError(authError.message);
      return;
    }

    // Redeeming the code links this user to the course/university it unlocks.
    // redeem_activation_code is a SECURITY DEFINER function — see sql/functions.sql.
    if (mode === "signup" && code) {
      await supabase.rpc("redeem_activation_code", { p_code: code.trim() });
    }

    setLoading(false);
    router.push(next);
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10 bg-sand">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-xl font-bold text-plum">
            {t.appName}
          </Link>
          <button
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="text-sm text-plum border border-line rounded-full px-3 py-1"
          >
            {lang === "ar" ? "EN" : "عربي"}
          </button>
        </div>

        <div className="flex gap-4 text-sm mb-6 text-ink/70">
          <span className={step === 1 ? "font-bold text-plum" : ""}>{t.activationStep}</span>
          <span className={step === 2 ? "font-bold text-plum" : ""}>{t.accountStep}</span>
        </div>

        <div className="card p-6">
          {step === 1 && (
            <form onSubmit={handleVerifyCode}>
              <h1 className="text-lg font-bold mb-2">{t.enterCode}</h1>
              <p className="text-sm text-ink/60 mb-4">{t.enterCodeHint}</p>

              <label className="text-sm font-medium block mb-1">{t.codeLabel}</label>
              <input
                className="input mb-3 tracking-widest text-center"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX"
                required
              />

              {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

              <button className="btn-primary w-full" disabled={loading}>
                {loading ? "..." : t.verify}
              </button>

              <div className="text-sm text-center mt-5 pt-4 border-t border-line">
                <p className="text-ink/60 mb-1">{t.noCode}</p>
                <p className="text-ink/50 mb-2">{t.demoHint}</p>
                <Link href="/demo" className="text-plum font-semibold">
                  {t.demoCta}
                </Link>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-plum underline text-sm"
                  >
                    {t.alreadyHaveAccount}
                  </button>
                </div>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleAuth}>
              <h1 className="text-lg font-bold mb-4">
                {mode === "signup" ? t.signup : t.login}
              </h1>

              <label className="text-sm font-medium block mb-1">{t.email}</label>
              <input
                type="email"
                className="input mb-3"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label className="text-sm font-medium block mb-1">{t.password}</label>
              <input
                type="password"
                className="input mb-4"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />

              {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

              <button className="btn-primary w-full mb-3" disabled={loading}>
                {loading ? "..." : mode === "signup" ? t.signup : t.login}
              </button>

              <button
                type="button"
                onClick={() => setMode(mode === "signup" ? "login" : "signup")}
                className="text-plum text-sm underline w-full text-center block"
              >
                {mode === "signup" ? t.alreadyHaveAccount : t.signup}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
