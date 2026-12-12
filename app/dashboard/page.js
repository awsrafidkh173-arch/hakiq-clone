import Link from "next/link";
import { createClient } from "../../lib/supabaseServer";

export default async function DashboardPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // RLS makes this query only ever return courses the signed-in user
  // actually has a row for in user_access — see sql/rls_policies.sql.
  const { data: courses } = await supabase
    .from("courses")
    .select("id, name_ar, name_en, lectures(id, title_ar, title_en, question_count)")
    .order("created_at", { ascending: true });

  return (
    <main className="min-h-screen bg-sand px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-xl font-bold mb-1">مرحباً {user?.email}</h1>
        <p className="text-ink/60 mb-8">المحاضرات والمواد المتاحة لحسابك</p>

        <div className="space-y-4">
          {(courses || []).map((course) => (
            <div key={course.id} className="card p-5">
              <h2 className="font-bold mb-3">{course.name_ar}</h2>
              <ul className="space-y-2">
                {(course.lectures || []).map((lecture) => (
                  <li key={lecture.id}>
                    <Link
                      href={`/course/${course.id}/lecture/${lecture.id}`}
                      className="flex justify-between items-center p-3 rounded-lg hover:bg-sand border border-line"
                    >
                      <span>{lecture.title_ar}</span>
                      <span className="text-sm text-ink/50">
                        {lecture.question_count} سؤال
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {(!courses || courses.length === 0) && (
            <div className="card p-6 text-center text-ink/60">
              لا توجد مواد مفعّلة بعد. فعّل كود جديد من صفحة الدخول.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
