# Deployment Guide — Science Smart Portal

This guide covers deploying the Science Smart Portal to production using **Render** (backend) and **Netlify** (frontend).

## Table of Contents
- [Environment Variables](#environment-variables)
- [Backend Deployment (Render)](#backend-deployment-render)
- [Frontend Deployment (Netlify)](#frontend-deployment-netlify)
- [Database Setup](#database-setup)
- [Post-Deployment Checklist](#post-deployment-checklist)

---

## Environment Variables

The application requires the following environment variables. Copy from `.env.example` and fill in your production values.

### Required Variables

| Variable | Description | Example Value |
|----------|-------------|---|
| `PORT` | Port for the development/production server | `5173` (dev), `8080` (prod) |
| `BASE_PATH` | Base path for the application (set `/` for root) | `/` or `/science-portal` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `NODE_ENV` | Environment mode (`development` or `production`) | `production` |

### Creating .env for Production

1. Copy `.env.example` to `.env`
2. Fill in all required values with production values
3. **NEVER** commit `.env` to version control — it's in `.gitignore`

---

## Backend Deployment (Render)

Deploy the backend API and database management to Render.

### Step 1: Create PostgreSQL Database on Render

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "PostgreSQL"
3. Enter database name: `sciencesmart`
4. Select region closest to your users
5. Choose plan (Free for development, Paid for production)
6. Click "Create Database"
7. Copy the **Internal Database URL** — this becomes your `DATABASE_URL`

### Step 2: Deploy Backend Service

If you have a backend API (Node.js, Python, etc.):

1. Go to Render Dashboard → "New +" → "Web Service"
2. Connect your Git repository
3. Set **Name**: `science-portal-api`
4. Set **Environment**: `Node` (if Node.js backend)
5. Set **Build Command**: `pnpm install --ignore-scripts && pnpm run build`
6. Set **Start Command**: `node dist/index.js` (adjust for your backend)
7. Add Environment Variables:
   - `DATABASE_URL` = (PostgreSQL URL from step 1)
   - `NODE_ENV` = `production`
8. Click "Create Web Service"

### Step 3: Run Database Migrations

After backend service is created:

1. Go to backend service → "Shell"
2. Run migrations:
   ```bash
   pnpm run push
   ```

### Backend URLs

- **API Base URL**: Provided by Render (e.g., `https://science-portal-api.onrender.com`)
- **Database URL**: Provided by Render (PostgreSQL connection string)

---

## Frontend Deployment (Netlify)

Deploy the React frontend to Netlify.

### Step 1: Connect Repository to Netlify

1. Go to [Netlify Dashboard](https://app.netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Select GitHub and authorize Netlify
4. Choose your repository
5. Click "Connect account"

### Step 2: Configure Build Settings

1. **Build command**: 
   ```bash
   pnpm run build
   ```

2. **Publish directory**: 
   ```
   1-config-files/artifacts/science-portal/dist/public
   ```

3. **Environment Variables** (in Site Settings → Build & Deploy → Environment):
   - `PORT` = `5173`
   - `BASE_PATH` = `/`
   - `NODE_ENV` = `production`

### Step 3: Add SPA Redirect Rules

For single-page app (SPA) routing to work correctly on Netlify:

1. Create file: `1-config-files/artifacts/science-portal/public/_redirects`
2. Content (already created):
   ```
   /* /index.html 200
   ```
   This redirects all non-file requests to index.html for client-side routing.

### Step 4: Deploy

1. Click "Deploy site"
2. Build process begins automatically
3. Once complete, your site is live at: `https://your-site-name.netlify.app`

### Frontend Environment

- **Frontend URL**: Provided by Netlify (e.g., `https://science-portal.netlify.app`)
- **API Base URL**: Update in frontend code if different from `BASE_PATH`

---

## Database Setup

### PostgreSQL Database

#### Local Development
```bash
# Using Docker (recommended)
docker run --name sciencesmart-postgres \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=sciencesmart \
  -p 5432:5432 \
  postgres:15

# Database URL: postgresql://user:password@localhost:5432/sciencesmart
```

#### Running Drizzle Migrations

```bash
# Push schema to database
pnpm run -F @workspace/db push

# Force push (use with caution)
pnpm run -F @workspace/db push-force
```

#### Schema Location
- Schema files: `lib/db/src/schema/`
- Drizzle config: `lib/db/drizzle.config.ts`

---

## API Configuration

### Base URL for Frontend

If your backend API is on a different domain/port:

1. Update `lib/api-client-react/src/custom-fetch.ts`
2. Set the base URL:
   ```typescript
   setBaseUrl("https://science-portal-api.onrender.com");
   ```

---

## Post-Deployment Checklist

- [ ] Database migrations run successfully
- [ ] Environment variables set correctly on both Render and Netlify
- [ ] Frontend can connect to backend API (check network requests in browser devtools)
- [ ] Authentication works end-to-end
- [ ] All pages load without 404 errors
- [ ] User can log in, navigate, and perform core actions
- [ ] No console errors in browser devtools
- [ ] Performance is acceptable (check Netlify and Render dashboards)

---

## Monitoring & Logs

### Render
- Backend logs: Dashboard → Service → "Logs" tab
- Database logs: Dashboard → Database → "Logs" tab

### Netlify
- Build logs: Deployments → Click a deployment → "Deploy log"
- Runtime logs: Analytics → "Netlify Function logs" (if using serverless functions)

---

## Rollback & Troubleshooting

### If deployment fails:

1. **Check environment variables** — Missing vars are the most common cause
2. **Check build logs** — Netlify/Render provide detailed error messages
3. **Check database connection** — Verify `DATABASE_URL` format
4. **Local testing** — Run `pnpm run dev` locally to reproduce issues

### Rollback to previous version:

**Netlify**: Deployments → Click a previous deployment → "Publish deploy"  
**Render**: Dashboard → Service → "Deploys" → Redeploy an earlier version

---

## Support

For issues or questions:
- **Frontend**: [Netlify Docs](https://docs.netlify.com)
- **Backend**: [Render Docs](https://render.com/docs)
- **Database**: [PostgreSQL Docs](https://www.postgresql.org/docs/)
- **This Project**: Refer to README.md in repository root
