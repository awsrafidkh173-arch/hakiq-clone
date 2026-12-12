"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabaseClient";

export default function ActivatePage() {
  const supabase = createClient();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleVerify() {
    if (!code.trim()) {
      setMessage("اكتب رمز التفعيل أول.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.rpc("redeem_code", {
      p_code: code,
    });

    setLoading(false);

    if (error) {
      console.error(error);
      setMessage("صار خطأ، حاول مرة ثانية.");
      return;
    }

    if (!data) {
      setMessage("الرمز غلط أو منتهي أو انستهلك.");
      return;
    }

    router.push("/course/" + data);
  }

  return (
    <main className="min-h-screen bg-sand px-4 py-10">
      <div className="max-w-md mx-auto card p-6 space-y-4">
        <h1 className="text-xl font-bold">رمز التفعيل</h1>
        <p className="text-ink/60">اكتب الرمز اللي وصلك حتى تفتح الكورس.</p>

        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="XXXX-XXXX"
          dir="ltr"
          className="w-full border rounded-lg p-3 text-center tracking-widest"
        />

        <button
          onClick={handleVerify}
          disabled={loading}
          className="w-full bg-plum text-white font-bold rounded-lg p-3 disabled:opacity-50"
        >
          {loading ? "جاري التحقق..." : "تحقق وتابع"}
        </button>

        {message && <p className="text-red-600 text-sm">{message}</p>}
      </div>
    </main>
  );
}
