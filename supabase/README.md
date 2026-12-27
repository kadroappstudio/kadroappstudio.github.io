# Сервер Kadro Studio (Supabase)

Тут лише код. Ключів у цій папці немає і бути не може: репозиторій публічний.

1. На supabase.com створи проєкт (регіон у ЄС). Відкрий SQL Editor, по черзі встав файли з `migrations`, натисни Run.
2. Authentication -> URL Configuration: Site URL і Redirect URLs = `https://kadroappstudio.github.io/`.
3. Authentication -> Providers -> Google: Client ID і Secret із Google Cloud (OAuth, тип Web application). Адреса повернення: `https://<проєкт>.supabase.co/auth/v1/callback`.
4. Authentication -> Providers -> Facebook: App ID і Secret із developers.facebook.com, та сама адреса повернення.
5. Edge Functions: розгорни одну функцію `ai`, у ній усе: розбір хука, пост для X, ідеї під нішу, порівняння: `supabase functions deploy ai --no-verify-jwt` (вхід вона перевіряє сама).
6. Edge Functions -> Secrets: `GEMINI_API_KEY` (з aistudio.google.com). Необов'язково: `GEMINI_MODELS` (моделі через кому, по черзі), `GEMINI_SEARCH=1` (міні-тренди, лише з платним Gemini), `ALLOWED_ORIGINS`.
7. Коди доступу: у таблицю `access_codes` додай SHA-256 відбитки і скільки разів код можна активувати (`max_uses`).
8. Щоб «Пост для X» був безкоштовний для тебе: увійди на сайті, потім у SQL Editor виконай `update public.profiles set pro = true where id = (select id from auth.users where email = 'ТВОЯ_ПОШТА');`. Пошту в репозиторій не записуй.
9. Project URL і публічний ключ (anon / publishable) впиши в `SUPABASE_URL` і `SUPABASE_KEY` в `account.js`. Кнопки Google і Facebook на сайті вмикаються самі, щойно їх дозволено в Authentication -> Providers. Ключ `service_role` нікуди не вставляй.
