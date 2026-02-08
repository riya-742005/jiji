# DEPLOYMENT GUIDE

## Quick Deployment to Popular Platforms

### Option 1: Heroku (Recommended for quick setup)

```bash
# 1. Install Heroku CLI
# Visit: https://devcenter.heroku.com/articles/heroku-cli

# 2. Login
heroku login

# 3. Create app
heroku create jiji-backend

# 4. Set environment variables
heroku config:set SUPABASE_URL=https://your-project.supabase.co
heroku config:set SUPABASE_ANON_KEY=your-anon-key
heroku config:set NODE_ENV=production

# 5. Deploy
git push heroku main

# 6. View logs
heroku logs --tail
```

### Option 2: Vercel

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy
vercel

# 3. Add environment variables in Vercel dashboard
# Project Settings → Environment Variables
```

### Option 3: Railway.app

```bash
# 1. Connect GitHub repo
# Visit: https://railway.app

# 2. Create new project
# Select "Deploy from GitHub"

# 3. Add environment variables
# In Railway dashboard
```

### Option 4: DigitalOcean App Platform

```bash
# 1. Connect GitHub account
# Visit: https://cloud.digitalocean.com/apps

# 2. Select this repository
# 3. Configure and deploy
```

## Environment Variables for Production

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://your-frontend.com
```

## Security Checklist

- [ ] All credentials in .env (not in code)
- [ ] RLS policies enabled in Supabase
- [ ] CORS configured for your frontend domain
- [ ] Rate limiting enabled (optional)
- [ ] HTTPS enforced
- [ ] Logging configured
- [ ] Error monitoring enabled (Sentry, etc.)

## Performance Optimization

```javascript
// Add caching headers
app.use((req, res, next) => {
  if (req.method === 'GET') {
    res.set('Cache-Control', 'public, max-age=300');
  }
  next();
});

// Add compression
const compression = require('compression');
app.use(compression());
```

## Monitoring & Logging

```javascript
// Integration with Sentry for error tracking
const Sentry = require("@sentry/node");

Sentry.init({ 
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0
});

app.use(Sentry.Handlers.errorHandler());
```
