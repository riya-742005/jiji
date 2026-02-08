# 🎬 VISUAL GUIDE - API FLOW & EXAMPLES

## Visual Request-Response Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND USER INTERFACE                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  [Search Box: "Explain RAG"] [Submit Button]            │   │
│  └────────────────────────┬────────────────────────────────┘   │
│                           │ User clicks Submit
│                           ▼
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  [Loading... Searching for resources]                   │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
           HTTP POST Request │
                             │ Content-Type: application/json
                             │ {query:"Explain RAG", limit:5}
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│               JIJI BACKEND SERVICE (Node.js)                    │
│                                                                  │
│  1. RECEIVE & VALIDATE                                          │
│  ┌──────────────────────────────────────────────────┐          │
│  │ ✓ Content-Type check                             │          │
│  │ ✓ Body parsing (JSON)                            │          │
│  │ ✓ Joi validation                                 │          │
│  │   - query: string, 3-500 chars, required ✓       │          │
│  │   - limit: number, 1-20, optional ✓              │          │
│  │ ✓ No validation errors                           │          │
│  └──────────────────────────────────────────────────┘          │
│                             │                                    │
│  2. AUTHENTICATE                                               │
│  ┌──────────────────────────────────────────────────┐          │
│  │ Extract user_id from JWT token                   │          │
│  │ user_id = "550e8400-e29b-41d4-a716-446655440000" │          │
│  └──────────────────────────────────────────────────┘          │
│                             │                                    │
│  3. CALL SERVICE                                                │
│  ┌──────────────────────────────────────────────────┐          │
│  │ contentService.fetchResources(                   │          │
│  │   "Explain RAG",  ← query                        │          │
│  │   5               ← limit                        │          │
│  │ )                                                │          │
│  └──────────────────────────────────────────────────┘          │
│                             │                                    │
│  4. QUERY DATABASE                                              │
│  ├─ Connect: supabase.from('resources')             │          │
│  ├─ Where: topic ILIKE '%RAG%'                     │          │
│  ├─ Limit: 5                                        │          │
│  └─ RLS Check: auth.uid() = user_id ✓             │          │
└────────────────────────────┬────────────────────────────────────┘
                             │
           Supabase SDK Call │ (HTTPS)
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SUPABASE DATABASE                            │
│                                                                  │
│  PostgreSQL Query Execution:                                   │
│  ┌──────────────────────────────────────────────────┐          │
│  │ SELECT id, title, type, url, topic, description │          │
│  │ FROM resources                                   │          │
│  │ WHERE topic ILIKE '%RAG%'                       │          │
│  │ LIMIT 5;                                         │          │
│  │                                                  │          │
│  │ ✓ Uses index: idx_resources_topic (fast!)       │          │
│  │ ✓ RLS verified: public read allowed             │          │
│  │ ✓ Returns 2 matching rows                        │          │
│  └──────────────────────────────────────────────────┘          │
│                             │                                    │
│  Results:                   │                                    │
│  ┌──────────────────────────────────────────────────┐          │
│  │ [Row 1] id: uuid1, title: "RAG Explained"       │          │
│  │         type: "ppt", topic: "RAG"               │          │
│  │         url: "https://..."                       │          │
│  │                                                  │          │
│  │ [Row 2] id: uuid2, title: "RAG Architecture"    │          │
│  │         type: "video", topic: "RAG"             │          │
│  │         url: "https://..."                       │          │
│  └──────────────────────────────────────────────────┘          │
└────────────────────────────┬────────────────────────────────────┘
                             │
           Response returned │ (HTTPS)
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│               JIJI BACKEND SERVICE (Node.js)                    │
│                                                                  │
│  5. GENERATE RESPONSE                                           │
│  ┌──────────────────────────────────────────────────┐          │
│  │ ✓ Format resources                              │          │
│  │ ✓ Generate answer text                          │          │
│  │ ✓ Add timestamp                                 │          │
│  └──────────────────────────────────────────────────┘          │
│                             │                                    │
│  6. ASYNC: SAVE QUERY (Fire & Forget)                          │
│  ┌──────────────────────────────────────────────────┐          │
│  │ INSERT INTO queries (user_id, query_text, ...)  │          │
│  │ VALUES (user_id, "Explain RAG", ...)            │          │
│  │ [This happens in background]                    │          │
│  └──────────────────────────────────────────────────┘          │
│                             │                                    │
│  7. SEND JSON RESPONSE                                          │
│  ┌──────────────────────────────────────────────────┐          │
│  │ HTTP 200 OK                                      │          │
│  │ Content-Type: application/json                  │          │
│  │                                                  │          │
│  │ {                                                │          │
│  │   "success": true,                              │          │
│  │   "data": {                                     │          │
│  │     "query": "Explain RAG",                     │          │
│  │     "answer": "Based on your question...",      │          │
│  │     "resources": [                              │          │
│  │       {                                          │          │
│  │         "title": "RAG Explained",                │          │
│  │         "type": "ppt",                          │          │
│  │         "url": "https://...",                    │          │
│  │         ...                                      │          │
│  │       }                                          │          │
│  │     ]                                            │          │
│  │   }                                              │          │
│  │ }                                                │          │
│  └──────────────────────────────────────────────────┘          │
└────────────────────────────┬────────────────────────────────────┘
                             │
           HTTP Response     │ (HTTPS)
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND USER INTERFACE                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Your Question: "Explain RAG"                           │   │
│  │                                                          │   │
│  │  Answer:                                                │   │
│  │  "Based on your question about RAG, I found 2           │   │
│  │   relevant learning resources for you."                 │   │
│  │                                                          │   │
│  │  📚 Resources:                                          │   │
│  │  ┌────────────────────────────────────────────────┐   │   │
│  │  │ 1. RAG Explained                               │   │   │
│  │  │    Type: PowerPoint Presentation               │   │   │
│  │  │    [📥 Download] [🔗 Preview]                 │   │   │
│  │  └────────────────────────────────────────────────┘   │   │
│  │  ┌────────────────────────────────────────────────┐   │   │
│  │  │ 2. RAG System Architecture                      │   │   │
│  │  │    Type: Video                                  │   │   │
│  │  │    [▶️ Play Video] [📂 Open Link]              │   │   │
│  │  └────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Error Flow Example

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER SENDS INVALID                       │
│                                                                  │
│  Request:                                                       │
│  POST /api/ask-jiji                                            │
│  {                                                              │
│    "query": "AI",    ← Only 2 characters!                       │
│    "limit": 5                                                   │
│  }                                                              │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│               JIJI BACKEND - VALIDATION LAYER                   │
│                                                                  │
│  Joi Schema Check:                                              │
│  ┌──────────────────────────────────────────────────┐          │
│  │ query: string                                    │          │
│  │   ✓ Type: string? YES                           │          │
│  │   ✓ Minimum 3 chars? NO ❌                      │          │
│  │   └─ Error: "must be at least 3 characters"    │          │
│  │                                                  │          │
│  │ Validation FAILED                               │          │
│  └──────────────────────────────────────────────────┘          │
│                             │                                    │
│  Generate Error Response:                                       │
│  ┌──────────────────────────────────────────────────┐          │
│  │ HTTP 400 Bad Request                             │          │
│  │ Content-Type: application/json                  │          │
│  │                                                  │          │
│  │ {                                                │          │
│  │   "success": false,                             │          │
│  │   "error": "Validation failed",                 │          │
│  │   "details": [                                  │          │
│  │     {                                            │          │
│  │       "message": "\"query\" must be at least 3   │          │
│  │                  characters long",               │          │
│  │       "path": ["query"],                        │          │
│  │       "type": "string.min"                      │          │
│  │     }                                            │          │
│  │   ]                                              │          │
│  │ }                                                │          │
│  └──────────────────────────────────────────────────┘          │
└────────────────────────────┬────────────────────────────────────┘
                             │
           HTTP 400 Response │
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND USER                            │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  ❌ Validation Error                                    │   │
│  │  "query" must be at least 3 characters long            │   │
│  │                                                          │   │
│  │  [Please try again with a longer search term]          │   │
│  │  [Search Box: "AI" with red border]                    │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Query Execution

```
Query: "Find resources about RAG"
│
├─ Parse query → Extract "RAG"
│
├─ Build SQL:
│  SELECT id, title, type, url, topic, description
│  FROM resources
│  WHERE topic ILIKE '%RAG%'
│  ORDER BY created_at DESC
│  LIMIT 5;
│
├─ Execute Query:
│  ├─ Check index: idx_resources_topic → FOUND ✓
│  ├─ Fast lookup: WHERE topic ILIKE '%RAG%'
│  ├─ Check RLS: Can user access? YES ✓
│  └─ Fetch results: [2 rows found]
│
└─ Return Results:
   [
     {id: uuid1, title: "RAG Explained", type: "ppt", topic: "RAG", ...},
     {id: uuid2, title: "RAG System Architecture", type: "video", topic: "RAG", ...}
   ]
```

---

## Success Scenarios

### Scenario 1: Exact Topic Match
```
Query: "Explain RAG"
Resources Found: 2 (RAG topic)
Response: HTTP 200 with resources
Answer: "Based on your question about RAG, I found 2 resources..."
```

### Scenario 2: Partial Match
```
Query: "Vector embeddings"
Resources Found: 1 (Embedding topic)
Response: HTTP 200 with resources
Answer: "Based on your question about Embedding, I found 1 resource..."
```

### Scenario 3: No Match
```
Query: "Xenophobic planetary transmutation"
Resources Found: 0
Response: HTTP 200 with empty resources array
Answer: "I couldn't find specific resources... Please try a different query"
```

### Scenario 4: Validation Error
```
Query: "AI"  (too short)
Response: HTTP 400 validation error
Error: "\"query\" must be at least 3 characters long"
```

---

## Performance Metrics

```
┌─────────────────────────────────────────┐
│        TYPICAL RESPONSE TIMES            │
├─────────────────────────────────────────┤
│                                         │
│ Request Validation:      5ms            │
│ Database Query:          45ms           │
│ Analytics Insert:        10ms           │
│ Response Generation:     10ms           │
│ Total Round-Trip:        70ms           │
│                                         │
│ Goal: < 200ms ✓                         │
│ Current: ~70ms ✓                        │
│                                         │
└─────────────────────────────────────────┘
```

---

## Database Structure Visualization

```
┌─────────────────────────────────────────────────────────┐
│                  PROFILES TABLE                         │
├──────────┬──────────┬──────────┬──────────┬─────────────┤
│ id (PK)  │ email    │ name     │ level    │ created_at  │
├──────────┼──────────┼──────────┼──────────┼─────────────┤
│ uuid-001 │ user@... │ John D.  │ beginner │ 2024-02-08  │
│ uuid-002 │ admin@.. │ Admin    │ advanced │ 2024-02-07  │
└──────────┴──────────┴──────────┴──────────┴─────────────┘

┌──────────────────────────────────────────────────────────────┐
│                   RESOURCES TABLE                           │
├────────┬──────────────┬──────────┬──────────┬───────────────┤
│ id (PK)│ title        │ type     │ topic    │ url           │
├────────┼──────────────┼──────────┼──────────┼───────────────┤
│ uuid-1 │ RAG Explained│ ppt      │ RAG      │ https://...   │
│ uuid-2 │ RAG Arch.    │ video    │ RAG      │ https://...   │
│ uuid-3 │ NLP Basics   │ article  │ NLP      │ https://...   │
│ uuid-4 │ LLM Apps     │ video    │ LLM      │ https://...   │
└────────┴──────────────┴──────────┴──────────┴───────────────┘

┌────────────────────────────────────────────────────────────┐
│                    QUERIES TABLE                           │
├────────┬──────────┬────────────────┬─────────┬─────────────┤
│ id (PK)│ user_id  │ query_text     │ topic   │ created_at  │
├────────┼──────────┼────────────────┼─────────┼─────────────┤
│ uuid-a │ uuid-001 │ Explain RAG    │ RAG     │ 2024-02-08  │
│ uuid-b │ uuid-001 │ LLM apps       │ LLM     │ 2024-02-08  │
│ uuid-c │ uuid-002 │ Vector search  │ Embed   │ 2024-02-07  │
└────────┴──────────┴────────────────┴─────────┴─────────────┘

↓ RLS POLICIES ↓

profiles:    auth.uid() = id              [Users see own profile]
resources:   true (SELECT), admin (write) [Public read, admin write]
queries:     auth.uid() = user_id         [Users see own queries]
```

---

## File Request Trace

```
User clicks: "Download RAG Explained.pptx"
│
├─ Frontend constructs URL:
│  https://storage.supabase.co/resources/rag-explained.pptx
│
├─ Browser downloads file:
│  ├─ Connect to Supabase Storage
│  ├─ Check file permissions
│  ├─ Stream file to user
│  └─ Complete download ✓
│
└─ User has: RAG Explained.pptx (4.2 MB)
```

---

## Architecture Layers

```
┌────────────────────────────────────────┐
│           Express App                  │
│         (src/server.js)                │
└────────────────┬───────────────────────┘
                 │
┌────────────────▼───────────────────────┐
│      Middleware Stack                  │
│  ├─ CORS                               │
│  ├─ Morgan Logging                     │
│  ├─ Auth                               │
│  ├─ Validation                         │
│  └─ Error Handler                      │
└────────────────┬───────────────────────┘
                 │
┌────────────────▼───────────────────────┐
│         Routes Layer                   │
│   (src/routes/jijiRoutes.js)           │
│  ├─ POST /api/ask-jiji                 │
│  └─ GET /api/health                    │
└────────────────┬───────────────────────┘
                 │
┌────────────────▼───────────────────────┐
│      Controller Layer                  │
│  (src/controllers/jijiController.js)   │
│   └─ askJiji(req, res, next)           │
└────────────────┬───────────────────────┘
                 │
┌────────────────▼───────────────────────┐
│       Service Layer                    │
│  (src/services/contentService.js)      │
│  ├─ fetchResources()                   │
│  ├─ saveQuery()                        │
│  └─ getUserProfile()                   │
└────────────────┬───────────────────────┘
                 │
┌────────────────▼───────────────────────┐
│        Data Layer                      │
│  (src/config/supabase.js)              │
│   └─ Supabase Client                   │
└────────────────┬───────────────────────┘
                 │
      ┌──────────┴──────────┐
      │                     │
  Supabase DB           Supabase Storage
  (PostgreSQL)          (PPT, Videos)
```

---

This visual guide helps understand the complete flow from frontend to database and back! 🎬
