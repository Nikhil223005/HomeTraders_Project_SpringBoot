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
- `FRONTEND_URL`: deployed frontend origin, used for CORS and OAuth redirects

The frontend accepts `VITE_API_BASE_URL` as an optional API base URL during build. Market prices may still include illustrative values.
