# Scheme Finder

Register, login, fill in your details and see which government schemes you are eligible for.
Every result has an **Open Official Website** button that opens the real government site.

- Frontend: React + Vite
- Backend: Node.js + Express + JWT login
- Users: MongoDB (if `MONGO_URI` is set) or a local file (default, no setup)
- 41 schemes (central + a few state schemes) in `backend/data/schemes.json`

## Run on your computer

You need Node.js 18 or newer.

```cmd
cd backend
copy .env.example .env
npm install
npm start
```
Open a second terminal:
```cmd
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

Edit `backend\.env` first and put a `JWT_SECRET` in it (command is written inside the file).
Without MONGO_URI, users are saved in `backend\data\users.json`.

## Put it live (one service, for example Render)

The backend also serves the built frontend, so you only need ONE service.

1. Upload this folder to GitHub (the `.gitignore` already keeps `.env` and `node_modules` out).
2. On Render create a **Web Service** from the repo.
   - Build Command: `npm run build`
   - Start Command: `npm start`
3. In **Environment** add:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = your long random text
   - `MONGO_URI` = your MongoDB Atlas connection string (needed, because Render free disk is temporary)
4. In MongoDB Atlas, under **Network Access**, allow `0.0.0.0/0`.

Do not set `VITE_API_URL`. The site calls `/api` on its own address, so there is no wrong-URL or CORS problem.

## Add or edit schemes

Open `backend/data/schemes.json`. Each scheme has `eligibility` rules:
`states`, `gender`, `occupations`, `categories`, `minAge`, `maxAge`, `maxIncome`, `disability`,
and `anyOf` (one of several rule sets must match). Then run `npm test` inside `backend`.

## Important

Eligibility rules are simplified and income limits are approximate. The official websites decide
the final eligibility. Check the links in `schemes.json` once in a while, because government
websites change their addresses.
"# govt-scheme-finder" 
