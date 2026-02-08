const contentService = require('../services/contentService');

// Main controller for /ask-jiji endpoint
const askJiji = async (req, res, next) => {
  try {
    const { query, limit = 5 } = req.body;
    const userId = req.userId;

    // Fetch relevant learning resources
    const resources = await contentService.fetchResources(query, limit);

    // Save query for analytics (fire-and-forget)
    contentService.saveQuery(userId, query).catch(err => 
      console.error('Analytics error:', err.message)
    );

    // Generate response
    const response = generateResponse(query, resources);

    // Log for debugging
    console.log(`Query from user ${userId}: "${query}" - Found ${resources.length} resources`);

    res.status(200).json({
      success: true,
      data: {
        query,
        answer: response.answer,
        resources: resources.map(r => ({
          id: r.id,
          title: r.title,
          type: r.type,
          url: r.url,
          description: r.description,
          topic: r.topic,
        })),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};

// Generate structured response
const generateResponse = (query, resources) => {
  // Mocked response generation - in production, could use AI/LLM
  const topic = extractTopic(query);
  
  let answer = '';
  
  if (resources.length > 0) {
    answer = `Based on your question about "${topic}", I found ${resources.length} relevant learning resources for you.`;
  } else {
    answer = `I couldn't find specific resources about "${topic}". Please try a different query or check the available resources.`;
  }

  return {
    answer,
    topic,
    resourceCount: resources.length,
  };
};

// Simple topic extraction (mocked - could be enhanced)
const extractTopic = (query) => {
  const keywords = {
    rag: ['rag', 'retrieval', 'augmented', 'generation'],
    llm: ['llm', 'language model', 'large model'],
    embedding: ['embedding', 'embeddings', 'vector'],
  };

  const lowerQuery = query.toLowerCase();
  
  for (const [topic, keywords_list] of Object.entries(keywords)) {
    if (keywords_list.some(kw => lowerQuery.includes(kw))) {
      return topic.toUpperCase();
    }
  }
  
  return 'General';
};

module.exports = {
  askJiji,
};
