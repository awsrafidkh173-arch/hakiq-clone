"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLang } from "../../../../../lib/i18n";
import { createClient } from "../../../../../lib/supabaseClient";

export default function LecturePage() {
  const { t } = useLang();
  const { lectureId } = useParams();
  const supabase = createClient();

  const [state, setState] = useState({ loading: true, questions: [], isDemo: false, total: 0 });
  const [revealed, setRevealed] = useState({});

  useEffect(() => {
    async function load() {
      // get_lecture_questions is a Postgres function (SECURITY DEFINER) that
      // decides server-side whether this user gets the full set or only the
      // first 20% — a client can never bypass this by editing JS.
      // See sql/functions.sql.
      const { data, error } = await supabase.rpc("get_lecture_questions", {
        p_lecture_id: lectureId,
      });

      if (!error && data) {
        setState({
          loading: false,
          questions: data.questions || [],
          isDemo: data.is_demo,
          total: data.total_count,
        });
      } else {
        setState({ loading: false, questions: [], isDemo: false, total: 0 });
      }
    }
    load();
  }, [lectureId]);

  if (state.loading) {
    return <main className="min-h-screen bg-sand flex items-center justify-center">...</main>;
  }

  return (
    <main className="min-h-screen bg-sand px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-lg font-bold mb-1">{t.lectures}</h1>
        <p className="text-sm text-ink/60 mb-6">
          {state.questions.length} {t.questionsOf} {state.total}
        </p>

        {state.isDemo && (
          <div className="card p-4 mb-6 border-gold bg-gold/10 text-sm">
            {t.demoLimitNotice}
          </div>
        )}

        <div className="space-y-4">
          {state.questions.map((q, idx) => (
            <div key={q.id} className="card p-5">
              <p className="font-medium mb-3">
                {idx + 1}. {q.prompt_ar}
              </p>
              <div className="space-y-2 mb-3">
                {q.choices.map((choice, i) => (
                  <div
                    key={i}
                    className="border border-line rounded-lg px-3 py-2 text-sm"
                  >
                    {choice}
                  </div>
                ))}
              </div>
              <button
                className="text-sm text-plum underline"
                onClick={() =>
                  setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))
                }
              >
                {revealed[q.id] ? "إخفاء الجواب" : "عرض الجواب"}
              </button>
              {revealed[q.id] && (
                <p className="text-sm text-plum font-semibold mt-2">
                  {q.answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
