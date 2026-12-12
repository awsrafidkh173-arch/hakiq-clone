"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "../../lib/i18n";
import { createClient } from "../../lib/supabaseClient";

export default function DemoPage() {
  const { t } = useLang();
  const supabase = createClient();
  const [lectures, setLectures] = useState([]);

  useEffect(() => {
    async function load() {
      // Publicly readable thanks to an RLS policy scoped to lectures marked
      // is_public_demo = true — see sql/rls_policies.sql.
      const { data } = await supabase
        .from("lectures")
        .select("id, title_ar, course_id, courses(name_ar)")
        .eq("is_public_demo", true);
      setLectures(data || []);
    }
    load();
  }, []);

  return (
    <main className="min-h-screen bg-sand px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <Link href="/login" className="text-plum font-bold text-lg">
          {t.appName}
        </Link>
        <h1 className="text-xl font-bold mt-4 mb-1">{t.demoCta}</h1>
        <p className="text-ink/60 mb-6">{t.demoHint}</p>

        <div className="space-y-3">
          {lectures.map((lecture) => (
            <Link
              key={lecture.id}
              href={`/course/${lecture.course_id}/lecture/${lecture.id}`}
              className="card p-4 flex justify-between items-center"
            >
              <span>{lecture.title_ar}</span>
              <span className="text-sm text-ink/50">{lecture.courses?.name_ar}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
