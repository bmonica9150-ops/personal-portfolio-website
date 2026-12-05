# Personal Portfolio Website (MERN)

Full-stack portfolio built for the Thiranex internship, with a secured admin dashboard for managing content.

- **Frontend:** React + Vite + React Router (`client/`)
- **Backend:** Node.js + Express (`server/`)
- **Database:** MongoDB with Mongoose
- **Tooling:** Postman for API testing, Jest + Supertest for automated tests, GitHub Actions for CI, Git + GitHub

## Features

**Public site**
- Responsive single-page layout: Hero, About, Skills, Projects, Contact
- Project detail pages (`/projects/:id`)
- Light and dark mode (remembers your choice)
- Contact form that stores messages in MongoDB

**Admin dashboard (`/admin`)**
- Login with email and password (JWT, bcrypt-hashed password)
- Add, edit and delete projects without touching code
- Read and delete messages from visitors

**Backend quality**
- JWT-protected write endpoints, whitelisted request fields
- `helmet` security headers, CORS limited to your frontend, body size limit
- Rate limiting on login (10 per 15 min) and contact form (5 per hour)
- Input validation and a central error handler
- 18 automated API tests that run without a database

## Run locally

You need Node.js 18+ and MongoDB (local install or a free MongoDB Atlas cluster).

```bash
# 1. Backend
cd server
cp .env.example .env     # set MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed             # creates your admin account and starter projects
npm run dev              # http://localhost:5000

# 2. Frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

Generate a strong secret for `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then open `http://localhost:5173/admin` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Personalise it

- Name, bio, skills and links: `client/src/data/profile.js`
- Projects: use the admin dashboard (or edit `server/seed.js` before seeding)

## Tests

```bash
cd server && npm test
cd client && npm run lint && npm run build
```

The same checks run automatically on every push through `.github/workflows/ci.yml`.

## API

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | none | Health check |
| POST | `/api/auth/login` | none | Returns a JWT (`email`, `password`) |
| GET | `/api/auth/me` | Bearer | Validate current token |
| GET | `/api/projects` | none | List projects |
| GET | `/api/projects/:id` | none | One project |
| POST | `/api/projects` | Bearer | Add project |
| PUT | `/api/projects/:id` | Bearer | Update project |
| DELETE | `/api/projects/:id` | Bearer | Delete project |
| POST | `/api/contact` | none | Save a message (`name`, `email`, `message`) |
| GET | `/api/contact` | Bearer | List messages |
| DELETE | `/api/contact/:id` | Bearer | Delete a message |

**Postman flow:** `POST /api/auth/login` → copy `token` → on other requests choose *Authorization → Bearer Token* and paste it.

## Deploy

1. **Database:** create a free cluster on MongoDB Atlas, add a database user, allow network access, copy the connection string.
2. **Backend (Render):** new Web Service from the repo, root directory `server`, build command `npm install`, start command `npm start`. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL, no trailing slash).
3. **Seed the production database once:** run `npm run seed` locally with `MONGO_URI` pointing at Atlas (and your `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
4. **Frontend (Vercel or Netlify):** root directory `client`, build command `npm run build`, output directory `dist`. Set `VITE_API_URL` to `https://<your-backend>.onrender.com/api`. The included `vercel.json` and `public/_redirects` make page refreshes work on routes like `/admin`.
5. Open the live site and check that projects load, the contact form saves, and admin login works.

## Push to GitHub

```bash
git init
git add .
git commit -m "Portfolio website: MERN stack with admin dashboard"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo>.git
git push -u origin main
```

Never commit `.env` files (already in `.gitignore`).
