# ZAVLEA V8 frontend

Extract beside the matching server package and follow the [upgrade guide](../START-HERE.md). Run `npm ci` from `web`. Use the root `npm run dev` to start both the API and web app, or run `npm run dev` in this folder when the API is already running.

The default proxy sends `/api` to API port 4000. For a different local API port, set `ZAVLEA_API_PROXY=http://127.0.0.1:YOUR_PORT` in `web/.env.local` and restart Vite. Supabase settings belong on the backend.

The ZIP includes source and the `dist` build. Run `npm run build` to regenerate it or `npm run preview` to test it with the backend running. For a deployed site, forward `/api` to the backend and set the web host to serve the app entry page for browser routes.

## Where to find the updates

- Courses & classes → Manage a course → Lessons, Classes or Course settings. Lesson forms accept extra years such as `2027, 2029`. Splitting recordings into separate lessons lets you choose exactly which recordings each extra year can see.
- Students & approvals → Contact and school, Review student, and owner-only exam/access and private-detail forms.
- Access requests → assistants submit a request, and owners can approve requests or grant access directly.
- Teaching assistants → edit, enable/disable, reset passwords, or remove accounts.
- Plans & pricing → set numeric limits. Academies → review owner's contact and sign-in status, expiry, plan and usage. Choose a plan when renewing.
- Academy branding → upload a PNG, JPEG or WebP logo up to 2 MB.
- My academies → check each approval status and switch academies with your existing email and password.
- My learning → filter Theory, Revision, Past paper discussion or Practical. Each course groups lessons by grade, term and topic.
- Academy branding → copy the complete academy or registration URL. Upload a logo file or import a direct public HTTPS image URL.
- Create your academy → choose a plan and continue to the payment page. The applicant can return later to see the status or upload a corrected receipt.
- The Tailwind v4 styles keep the original academy theme tokens. The frontend bundle serves its English and Sinhala fonts locally.

