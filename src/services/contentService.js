const supabase = require('../config/supabase');
const { searchMockResources } = require('./mockDataService');
const { fetchRealResources } = require('./resourceFetcherService');

// Fetch relevant resources based on user query
// Strategy: Try real APIs first, fallback to Supabase, then mock data
const fetchResources = async (query, limit = 5) => {
  try {
    // First, try to fetch from real APIs (GitHub, Stack Overflow, etc.)
    console.log(`[ContentService] Fetching resources for: "${query}"`);
    const realResources = await fetchRealResources(query, limit);
    
    if (realResources && realResources.length > 0) {
      console.log(`[ContentService] Got ${realResources.length} real resources from APIs`);
      return realResources;
    }
    
    // If real APIs don't have results, try Supabase
    const { data, error } = await supabase
      .from('resources')
      .select('id, title, type, url, topic, description, created_at')
      .ilike('topic', `%${query}%`)
      .limit(limit);

    if (error) {
      console.warn('[ContentService] Supabase error, falling back to alternatives:', error.message);
      // If Supabase fails, use mock data
      return searchMockResources(query, limit);
    }

    if (data && data.length > 0) {
      console.log(`[ContentService] Got ${data.length} resources from Supabase`);
      return data;
    }

    // If Supabase returns no results, use mock data
    console.log('[ContentService] No results from Supabase, using mock data');
    return searchMockResources(query, limit);
    
  } catch (err) {
    console.error('[ContentService] Error fetching resources:', err.message);
    // Final fallback to mock data
    return searchMockResources(query, limit);
  }
};

// Save query to database for analytics
const saveQuery = async (userId, query) => {
  try {
    const { data, error } = await supabase
      .from('queries')
      .insert([
        {
          user_id: userId,
          query_text: query,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      console.warn('Could not save query:', error.message);
      // Don't fail the request if analytics fail
      return null;
    }

    return data?.[0] || null;
  } catch (err) {
    console.error('Error saving query:', err.message);
    return null;
  }
};

// Fetch user profile for personalization
const getUserProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, email, learning_level')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      // PGRST116 = no rows returned (expected for demo)
      console.warn('Error fetching profile:', error.message);
    }

    return data || null;
  } catch (err) {
    console.error('Error in getUserProfile:', err.message);
    return null;
  }
};

module.exports = {
  fetchResources,
  saveQuery,
  getUserProfile,
};
