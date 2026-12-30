# Lamon & Son, Inc.

Website, online booking and staff dashboard. Built with Next.js, MongoDB (Mongoose) and Tailwind CSS.

## Run it locally

1. Install Node.js 22.13 or later and MongoDB, and make sure MongoDB is running.
2. Copy `.env.example` to `.env.local`.
3. `npm install`
4. `npm run create-user` to make a dashboard login.
5. `npm run dev`, then open http://localhost:3000. The dashboard is at `/admin`.

## Put it online with Vercel

1. In MongoDB Atlas, create a cluster in AWS N. Virginia (us-east-1), a database user with a strong password, and allow access from anywhere (0.0.0.0/0), because Vercel has no fixed address.
2. Copy the connection string and put `lamon_and_son` before the `?`, as in `mongodb+srv://USER:PASSWORD@HOST/lamon_and_son?retryWrites=true`.
3. Import the project in Vercel. In Settings, Environment Variables, add `MONGODB_URI` with that string. Leave `NEXT_PUBLIC_SITE_URL` out for a preview, which also keeps it out of Google.
4. Deploy, then open `/api/health`. It should say the database is connected.
5. Make the online dashboard login: save `MONGODB_URI=` and the same string in `.env.atlas.local`, then run `npm run create-user:live`.
6. When the real domain is connected, set `NEXT_PUBLIC_SITE_URL` to it, such as `https://example.com`, and deploy again.

Never commit the `.env` files. The local database and its logins are not copied online.

## Where things are

- `src/app/(site)` public pages
- `src/app/admin` staff dashboard
- `src/server/models` MongoDB models
- `src/server/services` booking, login and content logic
- `src/server/actions` form handlers
- `src/server/services/default-content.ts` text and prices used until staff edit them
