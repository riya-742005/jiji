# QUICK START - 5 MINUTE SETUP

## Step 1: Get Supabase Credentials (2 min)

1. Go to https://supabase.com
2. Sign up (free) or log in
3. Create new project
4. Wait for project to initialize
5. Go to **Settings → API**
6. Copy these values:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** → `SUPABASE_ANON_KEY`
   - **service_role secret** → `SUPABASE_SERVICE_KEY`

## Step 2: Setup Backend (2 min)

```bash
# Navigate to project
cd d:\Assignment_agent

# Copy environment template
cp .env.example .env

# Edit .env with your Supabase credentials
# On Windows: notepad .env
# On Mac/Linux: nano .env
```

Add your credentials:
```
SUPABASE_URL=https://abc123.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5...
PORT=3000
NODE_ENV=development
```

## Step 3: Create Database Schema (1 min)

1. Go to Supabase Dashboard → **SQL Editor**
2. Click **New Query**
3. Copy entire content of `supabase/schema.sql`
4. Paste into SQL editor
5. Click **Run**
6. Wait for success ✅

## Step 4: Start Backend (1 min)

```bash
# Install dependencies (one-time)
npm install

# Start server
npm run dev

# You should see:
# 🚀 Jiji Backend running on http://localhost:3000
```

## Step 5: Test It Works (1 min)

```bash
# In another terminal, test the API:
curl -X POST http://localhost:3000/api/ask-jiji \
  -H "Content-Type: application/json" \
  -d '{"query":"Explain RAG","limit":5}'

# Should return:
{
  "success": true,
  "data": {
    "query": "Explain RAG",
    "answer": "Based on your question about \"RAG\", I found 2 relevant learning resources for you.",
    "resources": [...]
  }
}
```

🎉 **That's it! Your backend is running!**

---

## Troubleshooting Quick Reference

| Issue | Solution |
|-------|----------|
| `Error: Missing Supabase credentials` | Check .env file has all 3 Supabase values |
| `ECONNREFUSED on port 3000` | Server didn't start - check npm install completed |
| `Database connection failed` | Verify SUPABASE_URL and SUPABASE_ANON_KEY are correct |
| `No resources found` | Run `supabase/schema.sql` script again to insert samples |
| `Validation error` | Query must be 3-500 characters |

---

## Next Steps

1. **Read** [README.md](README.md) for full documentation
2. **Test** endpoints in [API_TESTING.md](API_TESTING.md)
3. **Deploy** following [DEPLOYMENT.md](DEPLOYMENT.md)
4. **Build** frontend to consume this backend

---

## Useful Commands

```bash
# Development server with auto-reload
npm run dev

# Production server
npm start

# Install new package
npm install package-name

# View help
npm run

# Check Node version
node --version

# Clear node_modules and reinstall
rm -rf node_modules && npm install
```

---

## Need Help?

1. Check [README.md](README.md) **Troubleshooting** section
2. Verify all `.env` values are correct
3. Run `SELECT * FROM resources;` in Supabase to verify data
4. Check server logs for error messages

---

**Good luck! 🚀**
