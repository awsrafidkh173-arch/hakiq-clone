"use client";

import { createContext, useContext, useState } from "react";

export const dict = {
  ar: {
    appName: "هاكي كيو",
    tagline: "بنك أسئلة ثنائي اللغة مرتبط بمحاضرات جامعتك",
    activationStep: "١. رمز التفعيل",
    accountStep: "٢. إنشاء حساب / دخول",
    enterCode: "أدخل رمز التفعيل",
    enterCodeHint: "ابدأ بإدخال رمز التفعيل الجامعي، أو استكشف النسخة التجريبية الكاملة.",
    codeLabel: "رمز التفعيل",
    verify: "تحقق وتابع",
    noCode: "ليس لديك رمز تفعيل؟",
    demoHint: "استعرض كامل الموقع مع أول ٢٠٪ من أسئلة كل محاضرة.",
    demoCta: "معاينة النسخة التجريبية الكاملة",
    alreadyHaveAccount: "لديك حساب بالفعل؟ تسجيل الدخول مباشرة",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    lectures: "المحاضرات",
    locked: "مقفل",
    unlocked: "متاح",
    unlockWithCode: "فعّل هذه المادة برمز",
    questionsOf: "من أصل",
    demoLimitNotice: "هذه معاينة تجريبية: تعرض أول ٢٠٪ من الأسئلة فقط. فعّل المادة لرؤية الباقي.",
  },
  en: {
    appName: "HakiQ",
    tagline: "A bilingual, lecture-anchored question bank for your university",
    activationStep: "1. Activation code",
    accountStep: "2. Create account / Sign in",
    enterCode: "Enter your activation code",
    enterCodeHint: "Start with your university activation code, or explore the full demo.",
    codeLabel: "Activation code",
    verify: "Verify and continue",
    noCode: "Don't have a code?",
    demoHint: "Browse the whole site with the first 20% of each lecture's questions.",
    demoCta: "Preview the full demo",
    alreadyHaveAccount: "Already have an account? Sign in directly",
    email: "Email",
    password: "Password",
    login: "Sign in",
    signup: "Create account",
    lectures: "Lectures",
    locked: "Locked",
    unlocked: "Unlocked",
    unlockWithCode: "Unlock this course with a code",
    questionsOf: "of",
    demoLimitNotice: "This is a demo preview: only the first 20% of questions are shown. Activate the course to see the rest.",
  },
};

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState("ar");
  const t = dict[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <LangContext.Provider value={{ lang, setLang, t, dir }}>
      <div dir={dir} lang={lang}>
        {children}
      </div>
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LangProvider");
  return ctx;
}
