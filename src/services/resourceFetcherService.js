// Resource Fetcher Service - Fetches real resources from external APIs
// Integrates with GitHub, Stack Overflow, and other public APIs

const axios = require('axios');
const { searchMockResources } = require('./mockDataService');

// Cache to avoid duplicate API calls
const resourceCache = new Map();
const CACHE_TTL = 3600000; // 1 hour in milliseconds

// Fetch resources from GitHub
const fetchFromGitHub = async (query, limit) => {
  try {
    const response = await axios.get('https://api.github.com/search/repositories', {
      params: {
        q: `${query} language:python OR language:javascript stars:>100`,
        sort: 'stars',
        order: 'desc',
        per_page: limit,
      },
      timeout: 5000,
    });

    return response.data.items.map((item, idx) => ({
      id: `github-${idx}`,
      title: item.name,
      description: item.description || 'Popular repository for learning',
      type: 'article',
      topic: query,
      url: item.html_url,
    })).filter(r => r.title && r.url);
  } catch (error) {
    console.error('GitHub API error:', error.message);
    return [];
  }
};

// Fetch resources from Stack Overflow
const fetchFromStackOverflow = async (query, limit) => {
  try {
    const response = await axios.get('https://api.stackexchange.com/2.3/search', {
      params: {
        intitle: query,
        site: 'stackoverflow',
        pagesize: limit,
        order: 'desc',
        sort: 'relevance',
      },
      timeout: 5000,
    });

    return response.data.items.map((item, idx) => ({
      id: `so-${idx}`,
      title: item.title.replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
      description: 'Q&A from Stack Overflow community',
      type: 'article',
      topic: query,
      url: item.link,
    })).filter(r => r.title && r.url);
  } catch (error) {
    console.error('Stack Overflow API error:', error.message);
    return [];
  }
};

// Fetch resources from Medium
const fetchFromMedium = async (query, limit) => {
  try {
    const response = await axios.get(`https://medium.com/tag/${query}/latest`, {
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    // Return Medium tag page as a resource
    if (response.status === 200) {
      return [{
        id: 'medium-0',
        title: `${query} Articles on Medium`,
        description: `Curated articles and tutorials about ${query} from Medium`,
        type: 'article',
        topic: query,
        url: `https://medium.com/tag/${query}/latest`,
      }];
    }
  } catch (error) {
    console.error('Medium fetch error:', error.message);
  }
  return [];
};

// Fetch resources from YouTube
const fetchFromYouTube = async (query, limit) => {
  try {
    // Create YouTube search URL for the query
    const searchQuery = query.replace(/\s+/g, '+');
    const youtubeUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;
    
    return [{
      id: 'youtube-0',
      title: `YouTube Videos: ${query}`,
      description: `Video tutorials and explanations about ${query} from YouTube creators`,
      type: 'video',
      topic: query,
      url: youtubeUrl,
    }];
  } catch (error) {
    console.error('YouTube fetch error:', error.message);
  }
  return [];
};

// Curated resource mapping for common topics
const curatedResources = {
  rag: [
    {
      id: 'rag-1',
      title: 'LangChain - Build LLM applications with components',
      description: 'Framework for developing applications powered by language models',
      type: 'article',
      topic: 'RAG',
      url: 'https://github.com/langchain-ai/langchain',
    },
    {
      id: 'rag-2',
      title: 'RAG Systems - Retrieval Augmented Generation',
      description: 'Learn about RAG architecture and implementation',
      type: 'article',
      topic: 'RAG',
      url: 'https://www.promptingguide.ai/techniques/rag',
    },
    {
      id: 'rag-3',
      title: 'Vector Databases for RAG',
      description: 'Understanding vector databases for RAG systems',
      type: 'article',
      topic: 'RAG',
      url: 'https://www.pinecone.io/learn/vector-database/',
    },
    {
      id: 'rag-4',
      title: 'Retrieval Augmented Generation Explained (YouTube)',
      description: 'Video tutorials on RAG systems and how to build them',
      type: 'video',
      topic: 'RAG',
      url: 'https://www.youtube.com/results?search_query=retrieval+augmented+generation',
    }
  ],
  llm: [
    {
      id: 'llm-1',
      title: 'Hugging Face Transformers',
      description: 'State-of-the-art NLP models and libraries',
      type: 'article',
      topic: 'LLM',
      url: 'https://github.com/huggingface/transformers',
    },
    {
      id: 'llm-2',
      title: 'OpenAI Documentation',
      description: 'Official guides for using Large Language Models',
      type: 'article',
      topic: 'LLM',
      url: 'https://platform.openai.com/docs/guides/gpt',
    },
    {
      id: 'llm-3',
      title: 'DeepLearning.AI Short Courses',
      description: 'Free courses on LLMs and AI',
      type: 'video',
      topic: 'LLM',
      url: 'https://www.deeplearning.ai/',
    },
    {
      id: 'llm-4',
      title: 'Large Language Models Explained (YouTube)',
      description: 'Video tutorials on how language models work and their applications',
      type: 'video',
      topic: 'LLM',
      url: 'https://www.youtube.com/results?search_query=large+language+models',
    }
  ],
  embedding: [
    {
      id: 'emb-1',
      title: 'Sentence Transformers - Embeddings',
      description: 'Compute embeddings and semantic similarity',
      type: 'article',
      topic: 'Embedding',
      url: 'https://www.sbert.net/',
    },
    {
      id: 'emb-2',
      title: 'Hugging Face Embeddings Hub',
      description: 'Large collection of embedding models',
      type: 'article',
      topic: 'Embedding',
      url: 'https://huggingface.co/models?pipeline_tag=sentence-similarity',
    },
    {
      id: 'emb-3',
      title: 'Vector Embeddings and Semantic Search (YouTube)',
      description: 'Video explanations on embeddings, vector spaces, and semantic similarity',
      type: 'video',
      topic: 'Embedding',
      url: 'https://www.youtube.com/results?search_query=vector+embeddings',
    }
  ],
  nlp: [
    {
      id: 'nlp-1',
      title: 'spaCy - Industrial-strength NLP',
      description: 'Production-ready NLP library',
      type: 'article',
      topic: 'NLP',
      url: 'https://spacy.io/',
    },
    {
      id: 'nlp-2',
      title: 'NLTK - Natural Language Toolkit',
      description: 'Python library for NLP',
      type: 'article',
      topic: 'NLP',
      url: 'https://www.nltk.org/',
    },
    {
      id: 'nlp-3',
      title: 'Natural Language Processing Tutorials (YouTube)',
      description: 'Video tutorials covering NLP fundamentals and advanced techniques',
      type: 'video',
      topic: 'NLP',
      url: 'https://www.youtube.com/results?search_query=natural+language+processing',
    }
  ],
  security: [
    {
      id: 'sec-1',
      title: 'OWASP Machine Learning Security',
      description: 'Security best practices for ML systems',
      type: 'article',
      topic: 'Security',
      url: 'https://owasp.org/www-project-machine-learning-security/',
    },
    {
      id: 'sec-2',
      title: 'Data Privacy in AI',
      description: 'Implementing privacy in AI systems',
      type: 'article',
      topic: 'Security',
      url: 'https://www.coursera.org/learn/machine-learning-data-lifecycle-in-production',
    },
    {
      id: 'sec-3',
      title: 'AI Security and Privacy (YouTube)',
      description: 'Video lessons on securing AI systems and protecting data',
      type: 'video',
      topic: 'Security',
      url: 'https://www.youtube.com/results?search_query=AI+security+privacy',
    }
  ],
  database: [
    {
      id: 'db-1',
      title: 'Pinecone - Vector Database',
      description: 'Managed vector database for AI',
      type: 'article',
      topic: 'Database',
      url: 'https://www.pinecone.io/',
    },
    {
      id: 'db-2',
      title: 'Weaviate - Vector Database',
      description: 'Open-source vector search engine',
      type: 'article',
      topic: 'Database',
      url: 'https://weaviate.io/',
    },
    {
      id: 'db-3',
      title: 'Vector Databases Tutorial (YouTube)',
      description: 'Video tutorials on vector databases and semantic search',
      type: 'video',
      topic: 'Database',
      url: 'https://www.youtube.com/results?search_query=vector+database',
    }
  ]
};

// Main fetch function with fallback strategy
const fetchRealResources = async (query, limit = 5) => {
  const cacheKey = `${query}-${limit}`;
  
  // Check cache
  if (resourceCache.has(cacheKey)) {
    const cached = resourceCache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_TTL) {
      console.log(`[Cache Hit] Using cached results for "${query}"`);
      return cached.resources;
    }
  }

  let resources = [];
  const lowerQuery = query.toLowerCase();

  // Try curated resources first (more reliable)
  const curatedKey = Object.keys(curatedResources).find(key => lowerQuery.includes(key));
  if (curatedKey) {
    resources = curatedResources[curatedKey].slice(0, limit);
    console.log(`[Curated] Found ${resources.length} curated resources for "${query}"`);
  }

  // If not enough results, try GitHub
  if (resources.length < limit) {
    try {
      const gitHubResults = await fetchFromGitHub(query, limit - resources.length);
      resources = [...resources, ...gitHubResults];
      console.log(`[GitHub API] Found ${gitHubResults.length} GitHub resources`);
    } catch (error) {
      console.log(`[GitHub API] Failed: ${error.message}`);
    }
  }

  // If still not enough, try Stack Overflow
  if (resources.length < limit) {
    try {
      const soResults = await fetchFromStackOverflow(query, limit - resources.length);
      resources = [...resources, ...soResults];
      console.log(`[Stack Overflow API] Found ${soResults.length} Stack Overflow resources`);
    } catch (error) {
      console.log(`[Stack Overflow API] Failed: ${error.message}`);
    }
  }

  // If still not enough, try Medium
  if (resources.length < limit) {
    try {
      const mediumResults = await fetchFromMedium(query, 1);
      resources = [...resources, ...mediumResults];
      console.log(`[Medium] Found ${mediumResults.length} Medium resources`);
    } catch (error) {
      console.log(`[Medium] Failed: ${error.message}`);
    }
  }

  // If still not enough, try YouTube
  if (resources.length < limit) {
    try {
      const youtubeResults = await fetchFromYouTube(query, 1);
      resources = [...resources, ...youtubeResults];
      console.log(`[YouTube] Found ${youtubeResults.length} YouTube resources`);
    } catch (error) {
      console.log(`[YouTube] Failed: ${error.message}`);
    }
  }

  // If still no results, fall back to mock data
  if (resources.length === 0) {
    const mockResults = searchMockResources(query, limit);
    resources = mockResults;
    console.log(`[Fallback] Using ${mockResults.length} mock resources for "${query}"`);
  }

  // Cache results
  resourceCache.set(cacheKey, {
    resources,
    timestamp: Date.now(),
  });

  return resources.slice(0, limit);
};

module.exports = {
  fetchRealResources,
  fetchFromGitHub,
  fetchFromStackOverflow,
  fetchFromMedium,
  fetchFromYouTube,
};
