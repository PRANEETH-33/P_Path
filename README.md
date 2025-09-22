# propath
career guidance system 

## Database (MySQL) setup

This project uses Prisma for database access. To store real user accounts in MySQL, follow these steps:

1. Install and run MySQL (or use a hosted MySQL instance).
2. Create a database for the project, e.g. `propath_db`.
3. Set the `DATABASE_URL` environment variable in a `.env` file at the project root, for example:

```
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/propath_db"
```

4. Install Prisma CLI if you haven't already: `npm install -D prisma` and run:

```
npx prisma generate
npx prisma migrate dev --name init
```

5. Start the dev server and test the API endpoints:

```
npm run dev
```

API endpoints:
- POST /api/auth/register — body: { email, password, name }
- POST /api/auth/login — body: { email, password }

Notes:
- The project now includes `lib/prisma.ts` and the `app/api/auth/*` routes use Prisma to persist users.
- Keep credentials secure and do not commit `.env` to source control.
