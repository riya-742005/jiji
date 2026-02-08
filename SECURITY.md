/**
 * SECURITY ANALYSIS DOCUMENT
 * 
 * This document outlines security measures implemented
 * in the Jiji backend service.
 */

# SECURITY IMPLEMENTATION DETAILS

## 1. AUTHENTICATION & AUTHORIZATION

### Current Implementation
- **Auth Middleware** (`src/middleware/auth.js`)
  - Extracts user ID from Authorization header
  - Validates JWT tokens (production-ready structure)
  - Falls back to demo user for testing
  
- **Row-Level Security (RLS)**
  - Database-level access control
  - Cannot be bypassed by backend code
  - Tables: profiles, resources, queries

### RLS Policies Implemented

```sql
-- Profiles: Users see only their own
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Resources: Public read, admin-only modify
CREATE POLICY resources_select_all ON public.resources
  FOR SELECT USING (true);

CREATE POLICY resources_insert_admin ON public.resources
  FOR INSERT WITH CHECK (current_setting('app.current_user_role') = 'admin');

-- Queries: Users see only their own searches
CREATE POLICY queries_select_own ON public.queries
  FOR SELECT USING (auth.uid() = user_id);
```

### Security Benefit
✅ Multi-tenant isolation  
✅ Cannot access other users' data  
✅ Admin functions protected  
✅ Database enforces (not just code)  

---

## 2. INPUT VALIDATION & SANITIZATION

### Joi Schema Validation

```javascript
const schema = Joi.object({
  query: Joi.string()
    .trim()           // Remove whitespace
    .min(3)          // Minimum length
    .max(500)        // Maximum length
    .required(),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(20)
    .optional()
});
```

### Protection Against

| Attack | Prevention |
|--------|-----------|
| **SQL Injection** | Parameterized queries via Supabase SDK |
| **XSS** | String trimming + HTML escaping in responses |
| **Oversized Payloads** | 10MB request limit + max string length |
| **Type Confusion** | Joi enforces types (string/number) |
| **Buffer Overflow** | Max 500 chars per query |

### Example
```javascript
// ❌ VULNERABLE
const query = req.body.query;
db.query(`SELECT * FROM resources WHERE topic = '${query}'`);

// ✅ SAFE (our implementation)
const { value } = schema.validate(req.body);
const resources = await supabase
  .from('resources')
  .select()
  .ilike('topic', `%${value.query}%`);
```

---

## 3. SECRET MANAGEMENT

### Environment Variables Pattern

```
# ✅ SAFE: Secrets in .env (git-ignored)
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=ey...

# ❌ NEVER in code
const API_KEY = "ey..."; // VULNERABLE
```

### Implementation
- `.env.example` → public template (no secrets)
- `.env` → git-ignored (secrets only here)
- `.gitignore` → prevents accidental commits

### Verification
```bash
# Check for secrets in git history
git log -p | grep -i "apikey\|secret\|token"

# Scan node_modules excluded
cat .gitignore | grep node_modules
```

---

## 4. ERROR HANDLING

### Information Disclosure Prevention

```javascript
// ❌ VULNERABLE: Exposes internals
res.status(500).json({
  error: err.stack,  // Shows source code
  query: `SELECT * FROM ${table}`,  // Reveals DB schema
  userId: req.userId
});

// ✅ SAFE: Generic error message
res.status(500).json({
  success: false,
  error: 'Internal server error'
});

// Internal logging (safe)
console.error('Error:', err.message, err.stack);
```

### Benefits
✅ No stack traces to attackers  
✅ No database schema exposure  
✅ No PII leakage  
✅ Consistent error responses  

---

## 5. CORS CONFIGURATION

### Current (Development)
```javascript
app.use(cors()); // Allow all origins
```

### Recommended (Production)
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL,  // Specific domain
  credentials: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### Protection
✅ Prevents cross-site request forgery  
✅ Restricts API access to your frontend  
✅ Controls credential sharing  

---

## 6. RATE LIMITING (Recommended Addition)

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // 100 requests per window
  message: 'Too many requests'
});

app.use('/api/', limiter);
```

### Prevents
✅ Brute force attacks  
✅ DoS attacks  
✅ API abuse  

---

## 7. HTTPS/TLS

### Development
Local HTTP is acceptable for testing

### Production
```javascript
// Redirect HTTP to HTTPS
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && !req.secure) {
    return res.redirect(`https://${req.headers.host}${req.url}`);
  }
  next();
});
```

---

## 8. LOGGING & MONITORING

### Current Implementation
```javascript
// Morgan HTTP request logger
app.use(morgan('combined'));

// Error logging
console.error('Error:', err.message);

// Query logging
console.log(`Query from user ${userId}: "${query}"`);
```

### Production Enhancement: Sentry
```javascript
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

app.use(Sentry.Handlers.errorHandler());
```

---

## 9. DATA VALIDATION AT BOUNDARIES

### Input (Request)
```javascript
// Validate before processing
const { error, value } = schema.validate(req.body);
if (error) throw error;
```

### Output (Response)
```javascript
// Sanitize before sending
res.json({
  success: true,
  data: {
    resources: resources.map(r => ({
      id: r.id,
      title: r.title,
      // Don't expose: internal_user_id, admin_flag, etc.
    }))
  }
});
```

---

## 10. PRINCIPLE OF LEAST PRIVILEGE

### Database Users

```sql
-- Read-only user for analytics
CREATE ROLE analytics_user NOSUPERUSER;
GRANT SELECT ON queries TO analytics_user;

-- Application user (limited permissions)
CREATE ROLE app_user NOSUPERUSER;
GRANT SELECT, INSERT ON resources, queries TO app_user;
GRANT UPDATE ON profiles TO app_user;
```

### Benefits
✅ If app compromise, limited damage  
✅ Analytics service can't modify data  
✅ Service roles can't access user data  

---

## 11. AUDIT TRAIL

### Queries Table
```
user_id    → Who asked
query_text → What they asked
created_at → When
```

### Benefits
✅ Can audit user behavior  
✅ Detect suspicious patterns  
✅ Compliance (GDPR, etc.)  

---

## SECURITY CHECKLIST FOR DEPLOYMENT

- [ ] HTTPS enforced
- [ ] All secrets in `.env`
- [ ] `.env` in `.gitignore`
- [ ] CORS configured for your domain
- [ ] RLS enabled on all tables
- [ ] Rate limiting enabled
- [ ] Error monitoring (Sentry) configured
- [ ] Logging centralized
- [ ] Database backups configured
- [ ] Access logs reviewed regularly
- [ ] Dependencies updated
- [ ] No hardcoded credentials

---

## KNOWN LIMITATIONS & TODOs

### Current Limitations
- ❌ No automatic rate limiting
- ❌ No request signing
- ❌ No API key rotation
- ❌ Basic auth (no MFA)

### Recommended Additions
1. **Rate Limiting** - Prevent abuse
2. **API Key Management** - Revoke compromised keys
3. **Audit Logging** - Track all changes
4. **MFA** - Multi-factor authentication
5. **WAF** - Web Application Firewall
6. **DDoS Protection** - CloudFlare, AWS Shield
7. **Encryption at Rest** - Database encryption
8. **Secrets Rotation** - Regular key rotation

---

## COMPLIANCE CONSIDERATIONS

- **GDPR**: Implement data deletion endpoint
- **CCPA**: Allow users to download their data
- **SOC 2**: Audit logging, access controls
- **ISO 27001**: Security management systems

---

## SECURITY RESOURCES

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- Supabase Security: https://supabase.com/docs/guides/auth/auth-security
- Express Security: https://expressjs.com/en/advanced/best-practice-security.html

---

## INCIDENT RESPONSE

### If breach suspected:

1. **STOP** database access
2. **ROTATE** all credentials
3. **AUDIT** access logs
4. **NOTIFY** affected users
5. **PATCH** vulnerability
6. **VERIFY** remediation
7. **DOCUMENT** incident

---

**Security is an ongoing process, not a destination.**

Regularly review and update security measures.
