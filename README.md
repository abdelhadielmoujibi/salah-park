# ملاهي عمو صلاح

Run npm ci and npm start with Node 24+. Open http://127.0.0.1:3030 and use /#admin with the password set in ADMIN_PASSWORD or .env.admin. Local data stays in demo.sqlite. Run npm test for checks.

## Personal demo on Vercel

1. Push main to a private GitHub repository.
2. Create a free Neon Postgres project and run schema.sql in its SQL editor.
3. Import the GitHub repository into Vercel Hobby with preset Other, public as output directory and no build command.
4. Set DATABASE_URL to the Neon connection string. Set ADMIN_PASSWORD and PHONE_SECRET to different long random secrets. Keep PHONE_SECRET stable to retain visitor identities. Deploy and test with a fictional number twice, then check /#admin.
5. Use demo numbers only. Anyone with a number can submit it and see the total. Before commercial use, arrange eligible hosting, add rate limiting, and verify on-site attendance and number ownership.

Dates use Africa/Casablanca and Monday starts each week. Distinct visitors count phone numbers. The result clears after 20 seconds and the dashboard closes after five minutes.

