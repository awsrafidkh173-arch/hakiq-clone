-- Sample data so you can click through the app locally.

insert into universities (id, name_ar, name_en) values
  ('11111111-1111-1111-1111-111111111111', 'جامعة بغداد', 'University of Baghdad');

insert into courses (id, university_id, name_ar, name_en) values
  ('22222222-2222-2222-2222-222222222222',
   '11111111-1111-1111-1111-111111111111',
   'مبادئ البرمجة', 'Programming Fundamentals');

insert into lectures (id, course_id, title_ar, title_en, is_public_demo) values
  ('33333333-3333-3333-3333-333333333333',
   '22222222-2222-2222-2222-222222222222',
   'المحاضرة الأولى: المتغيرات', 'Lecture 1: Variables', true);

insert into questions (lecture_id, prompt_ar, choices, answer, position) values
  ('33333333-3333-3333-3333-333333333333', 'ما هو نوع المتغير الذي يخزن أرقام صحيحة؟', '["int", "string", "boolean", "float"]', 'int', 1),
  ('33333333-3333-3333-3333-333333333333', 'أي رمز يستخدم للتعليق بلغة JavaScript؟', '["//", "##", "--", "**"]', '//', 2),
  ('33333333-3333-3333-3333-333333333333', 'ما ناتج 5 % 2؟', '["1", "2", "0", "2.5"]', '1', 3),
  ('33333333-3333-3333-3333-333333333333', 'أي من هذه ليس نوع بيانات أساسي؟', '["array", "boolean", "number", "string"]', 'array', 4),
  ('33333333-3333-3333-3333-333333333333', 'كيف تعلن عن متغير ثابت لا يتغير بـ JS؟', '["const", "var", "let", "static"]', 'const', 5);

-- An activation code that unlocks this course, usable once.
insert into activation_codes (code, course_id, max_redemptions) values
  ('DEMO-1234', '22222222-2222-2222-2222-222222222222', 50);
