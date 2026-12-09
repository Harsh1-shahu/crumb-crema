# Crumb & Crema — independently deployable MERN projects

The existing React design, routes, CSS, Three.js, GSAP, Lenis animations and admin interface are preserved. The API runs independently of the frontend. No root npm workspace or shared installation is needed.

```text
crumb-and-crema/
  frontend/            React + Vite + Tailwind
    package.json
    .env.example
    netlify.toml
    public/_redirects
    src/
  backend/             Node + Express + MongoDB
    package.json
    .env.example
    railway.json
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      index.js
      store.js
      catalog.js
  README.md
```

## 1. Run locally

Install Node.js 22 (22.12 or newer). Open the extracted `crumb-and-crema` directory in VS Code. In terminal 1:

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env`. On PowerShell use `Copy-Item .env.example .env`; on bash use `cp .env.example .env`. Set `MONGODB_URI` to your MongoDB connection string if desired. Use a separate development database. If left empty, the API uses local JSON demo data (including 12 example menu items) and disk images. Then:

```bash
npm run dev
```

If using a new MongoDB development database, run `npm run seed` once in another backend terminal to insert the sample catalogue. Alternatively set `SEED_DEMO_DATA=true` for the first start and change it back to false afterward.

Open terminal 2 from the project root:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL=http://localhost:5000/api`. Then run `npm run dev`.

- Website: http://localhost:5173
- Admin: http://localhost:5173/admin
- API health: http://localhost:5000/api/health
- Public menu: http://localhost:5000/api/menu

Demo admin: `admin@crumbandcrema.demo` / `ChangeMe123!` (development only). If you change the credentials in backend `.env`, use your new ones. Restart the backend after changing variables, and restart Vite after changing frontend variables. Use port 5173 consistently; if a different port is used, update FRONTEND_URL. For local LAN testing use the computer's LAN IP for the API and allow the corresponding frontend origin in FRONTEND_URL.

## 2. MongoDB Atlas

Create a cluster, database user with read/write access to your café database, and configure Network Access to permit your backend connection. Prefer narrow IP allowlisting where your hosting plan supports fixed egress IPs. If using a broader access rule, use strong database credentials and least privilege. Copy the connection string including a database name such as `crumb_crema`. URL-encode special characters in the password. Never commit the connection string.

Menu documents, uploaded images, and admin sessions are stored in MongoDB when configured. Image documents are limited to 5 MB per upload. No Railway volume is needed for production. Deleted menu items do not automatically delete uploaded image documents; unused images consume storage and may need manual maintenance. Production refuses to start without MongoDB and secure admin settings. Existing local JSON changes and uploaded files are not automatically migrated to MongoDB.

## 3. Deploy to Railway and Netlify

Push the extracted project to a new GitHub repository (or replace your existing project after making a backup). Ensure `frontend` and `backend` appear directly at the repository root. Do not push `.env` or `node_modules`. Each folder can also be placed in its own repository.

### Railway backend

Create a service from your GitHub repository. In service Settings, choose Root Directory `/backend` (or leave it at the repository root if the backend is its own repo). Start command `npm start`; use automatic Node dependency installation. Generate a public domain in Networking. Railway supplies PORT; the server listens on that port on `0.0.0.0`. Healthcheck path: `/api/health` (set manually if Railway does not discover the included railway.json). Configuration-as-code path can be set to `/backend/railway.json` for a monorepo if desired.

Add Railway Variables:

```env
NODE_ENV=production
MONGODB_URI=<your Atlas connection string>
ADMIN_EMAIL=<your actual admin email>
ADMIN_PASSWORD=<unique strong password at least 12 characters and at most 72 UTF-8 bytes>
JWT_SECRET=<random secret at least 32 characters>
FRONTEND_URL=https://your-netlify-site.netlify.app
TRUST_PROXY=1
SEED_DEMO_DATA=true
```

Generate a secret locally with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Replace all placeholders. Use the exact final Netlify site origin (no `/admin` or `/api`). Additional trusted frontend origins can be comma separated. If you haven't created the Netlify site yet, reserve its name first, or update this variable after creating the site. Set TRUST_PROXY=1 for Railway's single trusted reverse-proxy hop; adjust for any custom proxy topology. Set SEED_DEMO_DATA=false after the initial sample data is created; leaving it enabled can repopulate an empty menu on startup. Omit it or set false if you want a completely empty production menu.

Deploy and visit `https://YOUR-RAILWAY-DOMAIN/api/health`. Expect `{"ok":true,"storage":"mongodb"}`. Then visit `/api/menu` to verify the public catalogue.

### Netlify frontend

Import the same GitHub repository. Set:

| Setting | Value |
|---|---|
| Base directory | `frontend` |
| Build command | `npm run build` |
| Publish directory | `dist` (relative to the base) |
| Node version | 22 |

If using a separate frontend repository, leave Base directory empty. Add the environment variable `VITE_API_BASE_URL=https://YOUR-RAILWAY-DOMAIN/api` in Netlify (build scope). Do not add backend secrets to Netlify. The build checks for a valid HTTPS API URL on Netlify. Deploy or redeploy after changing this variable. The included SPA rewrite lets direct visits to `/admin`, `/coffee`, `/tea`, `/desserts`, `/offers`, and `/new` load React instead of returning 404. Update Railway FRONTEND_URL to the deployed Netlify origin if necessary and redeploy Railway.

## 4. Admin operations and API

The admin page is `/admin` on the frontend. Sign in, add an item, choose Coffee, Tea or Desserts, enter the regular price and optional lower offer price, upload an image or enter an HTTPS image URL, and select Available, New arrival, or Featured. Save. Customers see changes the next time they load or refresh the relevant route. Hidden items do not appear in public API results. New arrivals are explicitly marked by staff, not determined automatically by age.

| Method | API path | Access |
|---|---|---|
| GET | `/api/health` | public |
| GET | `/api/menu` | public |
| GET | `/api/menu/:id` | public, available items only |
| POST | `/api/admin/login` | rate-limited |
| GET | `/api/admin/me` | admin |
| POST | `/api/admin/logout` | admin |
| GET | `/api/admin/menu` | admin |
| POST | `/api/admin/menu` | admin |
| PUT | `/api/admin/menu/:id` | admin |
| DELETE | `/api/admin/menu/:id` | admin |
| POST | `/api/admin/upload` | admin, multipart `image` |
| GET | `/uploads/:filename` | public image |

Login JSON: `{"email":"...","password":"..."}`. Use returned `token` as `Authorization: Bearer <token>` for protected requests in Postman. The browser stores this token in sessionStorage for the current tab. It expires after 2 hours; logout revokes its server session. This is intentionally different from the original same-origin cookie design: it avoids third-party cookie restrictions on Netlify/Railway. Browser-accessible tokens can be exposed by XSS; do not inject untrusted HTML or third-party scripts, and always use HTTPS. CORS restricts allowed browser origins but does not replace API authentication. Production sessions are in MongoDB; local demo sessions expire on API restart. Credentials are configured on the backend only. There is no customer login, checkout, payment, or order management.

## 5. Test before production use

From backend: `npm test` runs catalogue and CORS middleware unit tests. With a local backend running using demo credentials and default port, `npm run smoke` checks login, protected routes, CRUD, filters, validation and logout. It creates and deletes a temporary menu item. From frontend: `npm run build` checks the production bundle. Verify both deployments manually: login, add a product with an uploaded image, refresh menu, edit discount, hide item, delete it, logout, reload a deep link and confirm image persists after backend restart.

In the generation environment, npm registry DNS access was blocked. The unit tests and backend JS syntax checks were run; dependency installation, Vite build, live HTTP smoke test, MongoDB integration and Railway/Netlify deployment have not been executed here. There are no generated lockfiles; commit each package-lock.json after a successful local install. The included name, contact information, menu data and sample images are placeholders from the existing project. No hosting account or live database has been provisioned.
