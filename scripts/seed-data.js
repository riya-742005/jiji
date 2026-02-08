/**
 * SAMPLE DATA GENERATOR
 * 
 * This file generates realistic sample data for testing
 * Run: node scripts/seed-data.js
 */

const supabase = require('../src/config/supabase');

const sampleResources = [
  {
    title: 'RAG Explained: Complete Guide',
    description: 'Learn Retrieval Augmented Generation from basics to advanced implementation. Covers architecture, use cases, and best practices.',
    type: 'ppt',
    topic: 'RAG',
    url: 'https://storage.googleapis.com/jiji-assets/rag-explained-complete.pptx',
    storage_path: 'resources/rag-explained-complete.pptx'
  },
  {
    title: 'Building Production LLM Apps',
    description: 'Step-by-step video on building production-ready Large Language Model applications with proper error handling, caching, and monitoring.',
    type: 'video',
    topic: 'LLM',
    url: 'https://youtube.com/embed/llm-production-apps',
    storage_path: 'resources/llm-production-apps.mp4'
  },
  {
    title: 'Vector Embeddings Deep Dive',
    description: 'Understand vector embeddings, similarity metrics, and semantic search. Essential for building modern RAG systems.',
    type: 'ppt',
    topic: 'Embedding',
    url: 'https://storage.googleapis.com/jiji-assets/embeddings-deep-dive.pptx',
    storage_path: 'resources/embeddings-deep-dive.pptx'
  },
  {
    title: 'RAG System Architecture',
    description: 'Enterprise-grade RAG system design including data ingestion pipelines, retrieval optimization, and scaling considerations.',
    type: 'video',
    topic: 'RAG',
    url: 'https://youtube.com/embed/rag-system-architecture',
    storage_path: 'resources/rag-system-architecture.mp4'
  },
  {
    title: 'NLP Fundamentals',
    description: 'Foundation concepts in Natural Language Processing including tokenization, part-of-speech tagging, and sentiment analysis.',
    type: 'article',
    topic: 'NLP',
    url: 'https://jiji.ai/docs/nlp-fundamentals',
    storage_path: 'resources/nlp-fundamentals.md'
  },
  {
    title: 'Prompt Engineering Best Practices',
    description: 'Master the art of prompt engineering. Learn techniques to get better results from language models with examples.',
    type: 'ppt',
    topic: 'LLM',
    url: 'https://storage.googleapis.com/jiji-assets/prompt-engineering.pptx',
    storage_path: 'resources/prompt-engineering.pptx'
  },
  {
    title: 'Database Optimization for AI',
    description: 'Optimize databases for AI workloads including indexing strategies, query optimization, and vector database integration.',
    type: 'video',
    topic: 'Database',
    url: 'https://youtube.com/embed/database-ai-optimization',
    storage_path: 'resources/database-ai-optimization.mp4'
  },
  {
    title: 'Privacy & Security in AI Systems',
    description: 'Implementing privacy and security measures in AI applications. Covers data protection, model security, and compliance.',
    type: 'ppt',
    topic: 'Security',
    url: 'https://storage.googleapis.com/jiji-assets/ai-security-privacy.pptx',
    storage_path: 'resources/ai-security-privacy.pptx'
  }
];

async function seedData() {
  try {
    console.log('🌱 Starting data seeding...');

    // Insert resources
    console.log('📚 Inserting resources...');
    const { data: resources, error: resourceError } = await supabase
      .from('resources')
      .insert(sampleResources)
      .select();

    if (resourceError) throw resourceError;
    console.log(`✅ Inserted ${resources.length} resources`);

    // Verify data
    console.log('\n📊 Verifying data...');
    const { data: allResources, error: verifyError } = await supabase
      .from('resources')
      .select('topic, count: count()');

    if (verifyError) throw verifyError;
    console.log('📈 Resources by topic:');
    allResources.forEach(row => {
      console.log(`   - ${row.topic}: ${row.count} resources`);
    });

    console.log('\n✅ Seeding complete!');
    console.log('💡 Next steps:');
    console.log('   1. Start server: npm run dev');
    console.log('   2. Test endpoint: curl -X POST http://localhost:3000/api/ask-jiji -H "Content-Type: application/json" -d \'{"query":"Explain RAG\"}\'');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  seedData();
}

module.exports = { seedData, sampleResources };
