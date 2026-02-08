/* ============================================================================
   JIJI FRONTEND - JAVASCRIPT APPLICATION
   ============================================================================ */

const API_BASE_URL = '/api';
const SEARCH_ENDPOINT = `${API_BASE_URL}/ask-jiji`;
const HEALTH_ENDPOINT = `${API_BASE_URL}/health`;

// DOM Elements
const queryInput = document.getElementById('queryInput');
const searchBtn = document.getElementById('searchBtn');
const limitSelect = document.getElementById('limitSelect');
const loading = document.getElementById('loading');
const errorContainer = document.getElementById('errorContainer');
const resultsSection = document.getElementById('resultsSection');
const answerBox = document.getElementById('answerBox');
const resourcesGrid = document.getElementById('resourcesGrid');
const noResults = document.getElementById('noResults');
const sampleBtns = document.querySelectorAll('.sample-btn');

/* ============================================================================
   INITIALIZATION
   ============================================================================ */

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    focusSearchInput();
});

function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    queryInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    sampleBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            queryInput.value = e.target.getAttribute('data-query');
            queryInput.focus();
            handleSearch();
        });
    });
}

function focusSearchInput() {
    setTimeout(() => queryInput.focus(), 300);
}

/* ============================================================================
   SEARCH FUNCTIONALITY
   ============================================================================ */

async function handleSearch() {
    const query = queryInput.value.trim();
    
    // Validation
    if (!query) {
        showError('Please enter a search query');
        queryInput.focus();
        return;
    }
    
    if (query.length < 3) {
        showError('Search query must be at least 3 characters');
        return;
    }

    // Show loading state
    showLoading();
    
    try {
        const limit = parseInt(limitSelect.value, 10);
        
        const response = await fetch(SEARCH_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query: query,
                limit: limit
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Search failed');
        }

        const data = await response.json();
        
        if (data.success) {
            displayResults(data.data);
        } else {
            showError(data.error || 'Failed to retrieve results');
        }
    } catch (error) {
        console.error('Search error:', error);
        showError(`Error: ${error.message || 'An unexpected error occurred'}`);
    } finally {
        hideLoading();
    }
}

/* ============================================================================
   DISPLAY RESULTS
   ============================================================================ */

function displayResults(data) {
    const { answer, resources, query } = data;
    
    // Show results section
    resultsSection.classList.remove('hidden');
    
    // Display answer
    displayAnswer(answer);
    
    // Display resources
    if (resources && resources.length > 0) {
        displayResources(resources);
        noResults.classList.add('hidden');
    } else {
        resourcesGrid.innerHTML = '';
        noResults.classList.remove('hidden');
    }
    
    // Hide error
    hideError();
    
    // Scroll to results
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

function displayAnswer(answer) {
    answerBox.innerHTML = `
        <h3>📝 Answer</h3>
        <p>${escapeHtml(answer)}</p>
    `;
}

function displayResources(resources) {
    resourcesGrid.innerHTML = resources.map(resource => createResourceCard(resource)).join('');
}

function createResourceCard(resource) {
    const typeIcon = getTypeIcon(resource.type);
    const typeLabel = resource.type.charAt(0).toUpperCase() + resource.type.slice(1);
    
    return `
        <div class="resource-card">
            <div class="resource-type ${resource.type}">
                <span>${typeIcon}</span>
                <span>${typeLabel}</span>
            </div>
            <h3>${escapeHtml(resource.title)}</h3>
            <p class="resource-description">${escapeHtml(resource.description || 'No description available')}</p>
            <span class="resource-topic">${escapeHtml(resource.topic || 'General')}</span>
            <div class="resource-actions">
                <a href="${resource.url}" target="_blank" rel="noopener noreferrer" class="resource-link" title="Open resource in new tab">
                    ${getActionText(resource.type)}
                </a>
                <button class="resource-link secondary" onclick="copyToClipboard('${resource.url.replace(/'/g, "\\'")}')">
                    📋 Copy
                </button>
            </div>
        </div>
    `;
}

function getTypeIcon(type) {
    const icons = {
        'ppt': '📊',
        'video': '🎥',
        'article': '📄',
        'document': '📑'
    };
    return icons[type] || '📦';
}

function getActionText(type) {
    const actions = {
        'ppt': '📥 Download PPT',
        'video': '▶️ Watch Video',
        'article': '� Read Article',
        'document': '� Open Document'
    };
    return actions[type] || '🔗 Open Link';
}

/* ============================================================================
   ERROR & LOADING STATES
   ============================================================================ */

function showLoading() {
    loading.classList.remove('hidden');
    resultsSection.classList.add('hidden');
    hideError();
    searchBtn.disabled = true;
}

function hideLoading() {
    loading.classList.add('hidden');
    searchBtn.disabled = false;
}

function showError(message) {
    errorContainer.innerHTML = `
        <div class="error-icon">⚠️</div>
        <div class="error-message">${escapeHtml(message)}</div>
    `;
    errorContainer.classList.remove('hidden');
    resultsSection.classList.add('hidden');
}

function hideError() {
    errorContainer.classList.add('hidden');
}

/* ============================================================================
   UTILITY FUNCTIONS
   ============================================================================ */

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Link copied to clipboard!');
    }).catch(() => {
        showNotification('Failed to copy link');
    });
}

function showNotification(message) {
    // Create a temporary notification
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: var(--success-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        box-shadow: var(--shadow-lg);
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/* ============================================================================
   DEMO: Auto-check health every 30 seconds
   ============================================================================ */

setInterval(checkHealth, 30000);

console.log('🎓 Jiji Frontend Loaded Successfully');
console.log('📝 Try searching for: "Explain RAG", "LLM", "Embeddings", or "NLP"');
