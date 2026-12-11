# Homesteader React Landing Page

## Run in VS Code
1. Install Node.js LTS.
2. Extract this ZIP and open the `Homesteader_React_Landing_Page` folder in VS Code.
3. Open Terminal in that folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL printed by Vite.

## Included
- Responsive React landing page
- Navigation and mobile menu
- Crop category filtering and search
- Searchable illustrative market prices
- Enquiry form modal and validation
- User registration and sign-in, including Google sign-in
- User, staff, and agency password reset flows
- Newsletter form demo
- Crop imagery from Unsplash

## Backend deployment
Configure these environment variables for the Spring Boot service:

- `DB_URL`: TiDB URL in `jdbc:mysql://...`, `mysql://...`, or host-only format (defaults to port 4000, database `homesteader`, and verified TLS)
- `DB_USERNAME` and `DB_PASSWORD`: database credentials
- `MAIL_USERNAME` and `MAIL_PASSWORD`: SMTP credentials used to send reset links
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: Google OAuth credentials
- `FRONTEND_URL`: exact deployed frontend origin (for example `https://example.netlify.app`, without a trailing path), used for CORS, password-reset links, and OAuth redirects. Netlify deploy previews for this site are also allowed.

On Netlify, leave `VITE_API_BASE_URL` unset to use same-origin `/api`, `/oauth2`, and `/login/oauth2` proxies in `public/_redirects`; this keeps session cookies first-party. Set the Render variable `GOOGLE_OAUTH_REDIRECT_URI` to `https://hometraders-project-springboot.netlify.app/login/oauth2/code/google`, and add that exact URI to the Google Cloud OAuth client's authorized redirect URIs. Keep the existing Render callback URI registered if you still need direct-backend OAuth access.

For local development, the app calls `http://localhost:8080/api` by default; `VITE_API_BASE_URL` can override that base (with or without `/api`). To test Google OAuth locally, set the backend `GOOGLE_OAUTH_REDIRECT_URI` to `http://localhost:8080/login/oauth2/code/google` and register that URI in Google Cloud as well. Market prices may still include illustrative values.
