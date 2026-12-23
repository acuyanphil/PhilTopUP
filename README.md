# PhilTopUp setup
1. Create a Supabase project. Run `schema.sql` in the SQL Editor.
2. Paste your Project URL and publishable/anon key into `config.js`.
3. Run a local server in this folder: `python -m http.server 5500`, then open http://localhost:5500 (log in does not work from a double-clicked file).
4. Supabase > Authentication > URL Configuration: set the Site URL, and add `http://localhost:5500/**` (later your real domain) to Redirect URLs.
5. Google sign-in: in Google Cloud Console create an OAuth Client ID (Web). Use the callback URL shown in Supabase > Authentication > Providers > Google, then paste the Client ID and Secret there.
6. Create your account on the site, then run the last line of `schema.sql` with your email to become admin.
7. Admin panel: `/admin.html` (not linked anywhere on the store).
8. Set your prices in Admin > Configuration and the custom rate in Settings.
9. Test security: `node security_test.mjs`.

Notes: Google sign-in only shares your customer's email and basic profile; the site never sees their Google password.
Before going public, turn on CAPTCHA and email confirmation in Supabase. The order limit is per username, so it won't stop a determined spammer.
