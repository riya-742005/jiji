// Mock data service - provides demo data when Supabase is unavailable
// This allows the frontend to work without real database credentials

const mockResources = [
  {
    id: '1',
    title: 'RAG Explained: Complete Guide',
    description: 'Learn Retrieval Augmented Generation from basics to advanced implementation. Covers architecture, use cases, and best practices. Retrieval augmented generation fundamentals.',
    type: 'article',
    topic: 'RAG',
    url: 'https://www.anthropic.com/research'
  },
  {
    id: '2',
    title: 'Building Production LLM Apps',
    description: 'Step-by-step guide on building production-ready Large Language Model applications with proper error handling, caching, and monitoring. Learn LLM deployment strategies.',
    type: 'video',
    topic: 'LLM',
    url: 'https://www.youtube.com/results?search_query=building+production+llm+applications'
  },
  {
    id: '3',
    title: 'Vector Embeddings Deep Dive',
    description: 'Understand vector embeddings, similarity metrics, and semantic search. Essential for building modern RAG systems. Learn about embedding models and vector space.',
    type: 'article',
    topic: 'Embedding',
    url: 'https://huggingface.co/blog/sentence-transformers-in-the-HuggingFace-Hub'
  },
  {
    id: '4',
    title: 'RAG System Architecture',
    description: 'Enterprise-grade RAG system design including data ingestion pipelines, retrieval optimization, and scaling considerations. Best practices for RAG.',
    type: 'article',
    topic: 'RAG',
    url: 'https://github.com/langchain-ai/langchain'
  },
  {
    id: '5',
    title: 'NLP Fundamentals',
    description: 'Foundation concepts in Natural Language Processing including tokenization, part-of-speech tagging, and sentiment analysis. Essential NLP techniques.',
    type: 'article',
    topic: 'NLP',
    url: 'https://www.coursera.org/learn/natural-language-processing'
  },
  {
    id: '6',
    title: 'Prompt Engineering Best Practices',
    description: 'Master the art of prompt engineering. Learn techniques to get better results from language models with examples. How to engineer effective prompts for LLM systems.',
    type: 'article',
    topic: 'LLM',
    url: 'https://github.com/brexhq/prompt-engineering'
  },
  {
    id: '7',
    title: 'Database Optimization for AI',
    description: 'Optimize databases for AI workloads including indexing strategies, query optimization, and vector database integration. Database fundamentals for AI.',
    type: 'article',
    topic: 'Database',
    url: 'https://www.pinecone.io/learn/vector-database/'
  },
  {
    id: '8',
    title: 'Privacy & Security in AI Systems',
    description: 'Implementing privacy and security measures in AI applications. Covers data protection, model security, and compliance. Privacy protection and security best practices.',
    type: 'article',
    topic: 'Security',
    url: 'https://owasp.org/www-project-machine-learning-security/'
  },
  {
    id: '9',
    title: 'Understanding RAG Systems (YouTube)',
    description: 'Comprehensive video explanations of retrieval augmented generation systems and how they work. Deep dive into RAG architecture and applications.',
    type: 'video',
    topic: 'RAG',
    url: 'https://www.youtube.com/results?search_query=retrieval+augmented+generation'
  },
  {
    id: '10',
    title: 'Language Models Explained (YouTube)',
    description: 'Video tutorials explaining language models and how they process text. Understand the fundamentals of large language models and their capabilities.',
    type: 'video',
    topic: 'LLM',
    url: 'https://www.youtube.com/results?search_query=how+language+models+work'
  },
  {
    id: '11',
    title: 'NLP Tutorial Series (YouTube)',
    description: 'Comprehensive video tutorials covering natural language processing from beginner to advanced topics. Learn text processing and analysis techniques.',
    type: 'video',
    topic: 'NLP',
    url: 'https://www.youtube.com/results?search_query=NLP+tutorial+series'
  },
  {
    id: '12',
    title: 'Vector Embeddings Explained (YouTube)',
    description: 'Video explanations of vector embeddings, word2vec, semantic similarity, and applications in search and recommendation systems.',
    type: 'video',
    topic: 'Embedding',
    url: 'https://www.youtube.com/results?search_query=vector+embeddings+explained'
  },
  {
    id: '13',
    title: 'AI Security Best Practices (YouTube)',
    description: 'Video lessons on securing AI systems, protecting models, and implementing data privacy in machine learning applications.',
    type: 'video',
    topic: 'Security',
    url: 'https://www.youtube.com/results?search_query=AI+security+best+practices'
  },
  {
    id: '14',
    title: 'Vector Database Deep Dive (YouTube)',
    description: 'Technical video tutorials on vector databases, indexing, similarity search, and building scalable vector search systems.',
    type: 'video',
    topic: 'Database',
    url: 'https://www.youtube.com/results?search_query=vector+database+tutorial'
  }
];

// Search in mock data with smart matching
const searchMockResources = (query, limit = 5) => {
  const lowerQuery = query.toLowerCase().trim();
  
  // If query is empty, return all resources
  if (!lowerQuery) {
    return mockResources.slice(0, limit);
  }
  
  // Common stop words to ignore (very minimal list)
  const stopWords = new Set(['is', 'the', 'a', 'an', 'and', 'or', 'in', 'at', 'by']);
  
  // Extract all words
  const allWords = lowerQuery.split(/\s+/).filter(w => w.length > 0);
  
  // Get meaningful words (exclude only very common stop words)
  const meaningfulWords = allWords.filter(w => !stopWords.has(w));
  
  // Use meaningful words if available, otherwise use all words
  const searchTerms = meaningfulWords.length > 0 ? meaningfulWords : allWords;
  
  // Score-based matching
  const scoredResults = mockResources.map(resource => {
    let score = 0;
    const title = resource.title.toLowerCase();
    const desc = resource.description.toLowerCase();
    const topic = resource.topic.toLowerCase();
    const combined = `${title} ${desc}`;
    
    // Exact match of topic - highest priority
    if (topic === lowerQuery) score += 1000;
    
    // Each search term matched
    searchTerms.forEach(term => {
      // Topic match (most important)
      if (topic === term) score += 300;
      if (topic.includes(term)) score += 200;
      
      // Title match
      if (title.includes(term)) score += 100;
      
      // Description match
      if (desc.includes(term)) score += 20;
    });
    
    return { resource, score };
  }).filter(item => item.score > 0);
  
  // Sort by score (highest first) and return top limit results
  return scoredResults
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.resource);
};

module.exports = {
  mockResources,
  searchMockResources
};
