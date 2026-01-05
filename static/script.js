/**
 * Enhanced Universal Search Engine & Voice Calculator
 * Features: Auto voice search, search history, 20+ results with images
 * DIRECT WEBSITE LINKS - No DuckDuckGo redirects
 */

// DOM Elements - Search
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const imageInput = document.getElementById('imageInput');
const imagePreview = document.getElementById('imagePreview');
const previewImg = document.getElementById('previewImg');
const removeImageBtn = document.getElementById('removeImage');
const clearBtn = document.getElementById('clearBtn');
const voiceBtn = document.getElementById('voiceBtn');
const dropZone = document.getElementById('dropZone');

// DOM Elements - Search History
const searchHistoryList = document.getElementById('searchHistoryList');
const clearSearchHistory = document.getElementById('clearSearchHistory');
const searchHistorySection = document.getElementById('searchHistorySection');
const exportHistory = document.getElementById('exportHistory');
const importHistory = document.getElementById('importHistory');
const importFile = document.getElementById('importFile');

// DOM Elements - Calculator
const calcVoiceBtn = document.getElementById('calcVoiceBtn');
const calcInput = document.getElementById('calcInput');
const calcButton = document.getElementById('calcButton');
const calcExpression = document.getElementById('calcExpression');
const calcResult = document.getElementById('calcResult');
const historyList = document.getElementById('historyList');
const clearHistory = document.getElementById('clearHistory');

// DOM Elements - Common
const loadingSpinner = document.getElementById('loadingSpinner');
const loadingText = document.getElementById('loadingText');
const visionResults = document.getElementById('visionResults');
const resultsSection = document.getElementById('resultsSection');
const errorMessage = document.getElementById('errorMessage');
const successMessage = document.getElementById('successMessage');
const quickStats = document.getElementById('quickStats');

// DOM Elements - Mode Switching
const searchModeBtn = document.getElementById('searchModeBtn');
const calcModeBtn = document.getElementById('calcModeBtn');
const searchSection = document.getElementById('searchSection');
const calculatorSection = document.getElementById('calculatorSection');

// State
let selectedImage = null;
let isVoiceListening = false;
let currentMode = 'search';
let calculationHistory = [];
let searchHistory = [];
let currentResults = [];
let totalSearches = 0;

/**
 * Initialize application
 */
function init() {
    setupEventListeners();
    loadSearchHistory();
    loadCalcHistory();
    updateStats();
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Mode switching
    searchModeBtn.addEventListener('click', () => switchMode('search'));
    calcModeBtn.addEventListener('click', () => switchMode('calculator'));
    
    // Search
    searchForm.addEventListener('submit', handleSearch);
    imageInput.addEventListener('change', handleImageSelect);
    removeImageBtn.addEventListener('click', removeImage);
    clearBtn.addEventListener('click', clearAll);
    voiceBtn.addEventListener('click', handleVoiceInput);
    
    // Search history
    clearSearchHistory.addEventListener('click', clearSearchHistoryData);
    exportHistory.addEventListener('click', exportSearchHistory);
    importHistory.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', importSearchHistory);
    
    // Calculator
    calcVoiceBtn.addEventListener('click', handleCalcVoice);
    calcButton.addEventListener('click', handleCalculation);
    calcInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleCalculation();
    });
    clearHistory.addEventListener('click', clearCalcHistory);
    
    // Example chips
    document.querySelectorAll('.example-chip').forEach(chip => {
        chip.addEventListener('click', (e) => {
            calcInput.value = e.target.dataset.expr;
            handleCalculation();
        });
    });
    
    // Drag and drop
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('drop', handleDrop);
    document.addEventListener('paste', handlePaste);
    
    document.addEventListener('dragover', (e) => e.preventDefault());
    document.addEventListener('drop', (e) => e.preventDefault());
}

/**
 * Switch between modes
 */
function switchMode(mode) {
    currentMode = mode;
    
    if (mode === 'search') {
        searchModeBtn.classList.add('active');
        calcModeBtn.classList.remove('active');
        searchSection.style.display = 'block';
        calculatorSection.style.display = 'none';
        searchHistorySection.style.display = 'block';
        quickStats.style.display = 'flex';
    } else {
        calcModeBtn.classList.add('active');
        searchModeBtn.classList.remove('active');
        searchSection.style.display = 'none';
        calculatorSection.style.display = 'block';
        searchHistorySection.style.display = 'none';
        visionResults.style.display = 'none';
        resultsSection.style.display = 'none';
        quickStats.style.display = 'none';
    }
    
    hideError();
    hideSuccess();
}

/**
 * Handle voice input with AUTO SEARCH
 */
function handleVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        showError('Voice input not supported. Use Chrome, Edge, or Safari.');
        return;
    }
    
    if (isVoiceListening) return;
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = () => {
        isVoiceListening = true;
        voiceBtn.classList.add('listening');
        searchInput.placeholder = '🎤 Listening...';
        searchInput.value = '';
    };
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        searchInput.value = transcript;
        
        if (selectedImage) removeImage();
        
        // AUTO SEARCH - Trigger search automatically
        showSuccess(`🎤 Voice detected: "${transcript}"`);
        setTimeout(() => {
            searchForm.dispatchEvent(new Event('submit'));
        }, 800);
    };
    
    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
            showError('Voice recognition failed. Please try again.');
        }
    };
    
    recognition.onend = () => {
        isVoiceListening = false;
        voiceBtn.classList.remove('listening');
        searchInput.placeholder = 'Type, speak, or upload image to search...';
    };
    
    recognition.start();
}

/**
 * Handle search submission
 */
async function handleSearch(e) {
    e.preventDefault();
    
    const query = searchInput.value.trim();
    
    if (!query && !selectedImage) {
        showError('Please enter a search query or upload an image.');
        return;
    }
    
    hideError();
    visionResults.style.display = 'none';
    resultsSection.style.display = 'none';
    
    loadingSpinner.style.display = 'block';
    loadingText.textContent = '🔍 Searching for results...';
    
    try {
        const formData = new FormData();
        
        if (selectedImage) formData.append('image', selectedImage);
        if (query) formData.append('query', query);
        formData.append('num_results', '25'); // Request 25 results
        
        const response = await fetch('/search', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        loadingSpinner.style.display = 'none';
        
        if (!response.ok || data.error) {
            showError(data.error || 'Search failed. Please try again.');
            return;
        }
        
        // Save to search history
        totalSearches++;
        addToSearchHistory({
            query: data.query,
            type: data.type,
            resultCount: data.results.length,
            timestamp: data.timestamp || new Date().toISOString(),
            hasVisionResults: !!data.vision_results
        });
        
        if (data.type === 'image' && data.vision_results) {
            displayVisionResults(data.vision_results);
        }
        
        displaySearchResults(data.results, data.query);
        showSuccess(`✓ Found ${data.results.length} results!`);
        updateStats();
        
    } catch (error) {
        loadingSpinner.style.display = 'none';
        showError('Network error. Please check your connection.');
        console.error('Search error:', error);
    }
}

/**
 * Add to search history
 */
function addToSearchHistory(searchData) {
    searchHistory = searchHistory.filter(s => s.query !== searchData.query);
    searchHistory.unshift(searchData);
    
    if (searchHistory.length > 50) {
        searchHistory = searchHistory.slice(0, 50);
    }
    
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    displaySearchHistory();
}

/**
 * Load search history
 */
function loadSearchHistory() {
    try {
        const saved = localStorage.getItem('searchHistory');
        if (saved) {
            searchHistory = JSON.parse(saved);
            displaySearchHistory();
        }
        
        const searches = localStorage.getItem('totalSearches');
        if (searches) {
            totalSearches = parseInt(searches);
        }
    } catch (error) {
        console.error('Failed to load search history:', error);
    }
}

/**
 * Display search history
 */
function displaySearchHistory() {
    if (searchHistory.length === 0) {
        searchHistoryList.innerHTML = '<div class="empty-history">No search history yet. Start searching!</div>';
        return;
    }
    
    searchHistoryList.innerHTML = searchHistory.slice(0, 10).map((search, index) => `
        <div class="history-item search-history-item" data-index="${index}">
            <div class="search-history-icon">
                <i class="fas ${search.type === 'image' ? 'fa-image' : 'fa-search'}"></i>
            </div>
            <div class="search-history-content">
                <div class="search-history-query">${escapeHtml(search.query)}</div>
                <div class="search-history-meta">
                    <span><i class="fas fa-list"></i> ${search.resultCount} results</span>
                    <span><i class="fas fa-clock"></i> ${formatTime(search.timestamp)}</span>
                    ${search.hasVisionResults ? '<span><i class="fas fa-eye"></i> AI Analyzed</span>' : ''}
                </div>
            </div>
            <button class="search-history-delete" data-index="${index}" title="Remove">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.search-history-item').forEach(item => {
        item.addEventListener('click', (e) => {
            if (e.target.closest('.search-history-delete')) {
                const index = parseInt(e.target.closest('.search-history-delete').dataset.index);
                removeSearchHistoryItem(index);
            } else {
                const index = parseInt(item.dataset.index);
                const search = searchHistory[index];
                searchInput.value = search.query;
                removeImage();
                searchForm.dispatchEvent(new Event('submit'));
            }
        });
    });
}

/**
 * Remove search history item
 */
function removeSearchHistoryItem(index) {
    searchHistory.splice(index, 1);
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    displaySearchHistory();
    updateStats();
    showSuccess('✓ Removed from history');
}

/**
 * Clear search history
 */
function clearSearchHistoryData() {
    if (confirm('Clear all search history? This cannot be undone.')) {
        searchHistory = [];
        localStorage.removeItem('searchHistory');
        displaySearchHistory();
        updateStats();
        showSuccess('✓ Search history cleared!');
    }
}

/**
 * Export search history
 */
function exportSearchHistory() {
    if (searchHistory.length === 0) {
        showError('No search history to export');
        return;
    }
    
    const dataStr = JSON.stringify({
        version: '2.0',
        exportDate: new Date().toISOString(),
        totalSearches: totalSearches,
        history: searchHistory
    }, null, 2);
    
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `search-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showSuccess('✓ Search history exported!');
}

/**
 * Import search history
 */
function importSearchHistory(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const imported = JSON.parse(event.target.result);
            if (imported.history && Array.isArray(imported.history)) {
                searchHistory = [...imported.history, ...searchHistory];
                // Remove duplicates
                const seen = new Set();
                searchHistory = searchHistory.filter(s => {
                    const key = `${s.query}-${s.timestamp}`;
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                });
                searchHistory = searchHistory.slice(0, 50);
                localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
                displaySearchHistory();
                updateStats();
                showSuccess(`✓ Imported ${imported.history.length} search entries!`);
            } else {
                showError('Invalid file format');
            }
        } catch (error) {
            showError('Failed to import: Invalid JSON file');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

/**
 * Display vision results with locations
 */
function displayVisionResults(visionData) {
    // Labels
    if (visionData.labels && visionData.labels.length > 0) {
        const labelsHtml = visionData.labels.map(label => `
            <div class="label-badge">
                <i class="fas fa-tag"></i>
                ${label.description}
                <span class="confidence">${label.score}%</span>
            </div>
        `).join('');
        document.getElementById('labelsList').innerHTML = labelsHtml;
    }
    
    // Landmarks with locations
    if (visionData.landmarks && visionData.landmarks.length > 0) {
        document.getElementById('landmarksSection').style.display = 'block';
        const landmarksHtml = visionData.landmarks.map(landmark => `
            <div class="landmark-card">
                <div class="landmark-header">
                    <i class="fas fa-map-marker-alt"></i>
                    <strong>${landmark.description}</strong>
                    <span class="confidence">${landmark.score}%</span>
                </div>
                ${landmark.location ? `
                    <div class="landmark-location">
                        <i class="fas fa-globe"></i>
                        <span>Lat: ${landmark.location.lat.toFixed(4)}, Lng: ${landmark.location.lng.toFixed(4)}</span>
                        <a href="https://www.google.com/maps?q=${landmark.location.lat},${landmark.location.lng}" 
                           target="_blank" class="map-link">
                            <i class="fas fa-external-link-alt"></i> View on Map
                        </a>
                    </div>
                ` : ''}
            </div>
        `).join('');
        document.getElementById('landmarksList').innerHTML = landmarksHtml;
    }
    
    // Web Entities
    if (visionData.web_entities && visionData.web_entities.length > 0) {
        document.getElementById('webEntitiesSection').style.display = 'block';
        const entitiesHtml = visionData.web_entities.map(entity => `
            <div class="label-badge entity-badge">
                <i class="fas fa-globe"></i>
                ${entity.description}
                ${entity.score > 0 ? `<span class="confidence">${entity.score}%</span>` : ''}
            </div>
        `).join('');
        document.getElementById('webEntitiesList').innerHTML = entitiesHtml;
    }
    
    // Text
    if (visionData.texts && visionData.texts.length > 0) {
        document.getElementById('textsSection').style.display = 'block';
        document.getElementById('textsList').textContent = visionData.texts[0].description;
    }
    
    // Web Images
    if (visionData.web_images && visionData.web_images.length > 0) {
        document.getElementById('webImagesSection').style.display = 'block';
        const imagesHtml = visionData.web_images.map(imgUrl => `
            <div class="web-image-card">
                <img src="${escapeHtml(imgUrl)}" alt="Similar image" onerror="this.parentElement.style.display='none'">
            </div>
        `).join('');
        document.getElementById('webImagesList').innerHTML = imagesHtml;
    }
    
    visionResults.style.display = 'block';
}

/**
 * Extract clean direct URL from result
 * Ensures we get the actual website URL, not DuckDuckGo redirects
 */
function getDirectUrl(result) {
    // If result.url exists and is valid, use it directly
    if (result.url) {
        let url = result.url;
        
        // Check if it's a DuckDuckGo redirect URL
        if (url.includes('duckduckgo.com')) {
            // Try to extract the actual URL from DDG redirect
            try {
                const urlObj = new URL(url);
                const uddParam = urlObj.searchParams.get('uddg');
                if (uddParam) {
                    return decodeURIComponent(uddParam);
                }
            } catch (e) {
                console.warn('Failed to parse DDG URL:', e);
            }
        }
        
        return url;
    }
    
    // Fallback: construct URL from hostname if available
    if (result.hostname) {
        return `https://${result.hostname}`;
    }
    
    return '#';
}

/**
 * Display search results with DIRECT website links
 */
function displaySearchResults(results, query) {
    const resultsList = document.getElementById('resultsList');
    const resultsQuery = document.getElementById('resultsQuery');
    
    currentResults = results;
    
    resultsQuery.innerHTML = `
        <i class="fas fa-search"></i>
        Showing <strong>${results.length}</strong> results for: <strong>"${escapeHtml(query)}"</strong>
    `;
    
    resultsList.innerHTML = '';
    
    if (!results || results.length === 0) {
        resultsList.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>No results found</h3>
                <p>Try different keywords or check your spelling</p>
            </div>
        `;
    } else {
        results.forEach((result, index) => {
            const card = document.createElement('div');
            card.className = 'result-card';
            
            // Get the direct URL (no DuckDuckGo redirects)
            const directUrl = getDirectUrl(result);
            
            card.innerHTML = `
                <div class="result-number">#${index + 1}</div>
                <div class="result-content">
                    ${result.image ? `
                        <div class="result-image-container">
                            <img src="${escapeHtml(result.image)}" alt="Result" class="result-image" 
                                 onerror="this.parentElement.style.display='none'">
                        </div>
                    ` : ''}
                    <div class="result-text">
                        <h3 class="result-title">
                            <a href="${escapeHtml(directUrl)}" target="_blank" rel="noopener noreferrer">
                                ${escapeHtml(result.title)}
                            </a>
                        </h3>
                        <p class="result-snippet">${escapeHtml(result.snippet)}</p>
                        <div class="result-footer">
                            <span class="result-url">
                                <i class="fas fa-link"></i>
                                ${escapeHtml(getHostname(directUrl))}
                            </span>
                            ${result.source ? `
                                <span class="result-source">
                                    <i class="fas fa-database"></i> ${escapeHtml(result.source)}
                                </span>
                            ` : ''}
                            ${result.type ? `
                                <span class="result-type ${result.type}">
                                    <i class="fas fa-bookmark"></i> ${escapeHtml(result.type)}
                                </span>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
            resultsList.appendChild(card);
        });
    }
    
    resultsSection.style.display = 'block';
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

/**
 * Extract hostname from URL
 */
function getHostname(url) {
    try {
        return new URL(url).hostname;
    } catch (e) {
        return url;
    }
}

/**
 * Handle calculator voice input
 */
function handleCalcVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        showError('Voice input not supported in your browser.');
        return;
    }
    
    if (isVoiceListening) return;
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = () => {
        isVoiceListening = true;
        calcVoiceBtn.classList.add('listening');
        calcVoiceBtn.innerHTML = '<i class="fas fa-microphone"></i><span>🎤 Listening...</span>';
        calcExpression.textContent = 'Listening for math expression...';
        calcResult.textContent = '...';
    };
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        calcInput.value = transcript;
        calcExpression.textContent = `Voice: "${transcript}"`;
        
        setTimeout(() => handleCalculation(), 500);
    };
    
    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
            showError('Voice recognition failed. Please try again.');
        }
        calcExpression.textContent = 'Ready for calculation...';
        calcResult.textContent = '0';
    };
    
    recognition.onend = () => {
        isVoiceListening = false;
        calcVoiceBtn.classList.remove('listening');
        calcVoiceBtn.innerHTML = '<i class="fas fa-microphone"></i><span>Speak Math Expression</span>';
    };
    
    recognition.start();
}

/**
 * Handle calculation
 */
async function handleCalculation() {
    const expression = calcInput.value.trim();
    
    if (!expression) {
        showError('Please enter a mathematical expression.');
        return;
    }
    
    hideError();
    loadingSpinner.style.display = 'block';
    loadingText.textContent = 'Calculating...';
    
    try {
        const response = await fetch('/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ expression })
        });
        
        const data = await response.json();
        loadingSpinner.style.display = 'none';
        
        if (!response.ok || data.error) {
            showError(data.error || 'Calculation failed.');
            calcExpression.textContent = 'Error in expression';
            calcResult.textContent = '❌';
            return;
        }
        
        calcExpression.textContent = data.parsed;
        calcResult.textContent = formatNumber(data.result);
        
        addToHistory({
            original: data.original,
            parsed: data.parsed,
            result: data.result,
            timestamp: data.timestamp
        });
        
        showSuccess('✓ Calculation complete!');
        
    } catch (error) {
        loadingSpinner.style.display = 'none';
        showError('Network error. Please check your connection.');
        console.error('Calculation error:', error);
    }
}

/**
 * Add calculation to history
 */
function addToHistory(calc) {
    calculationHistory.unshift(calc);
    
    if (calculationHistory.length > 20) {
        calculationHistory = calculationHistory.slice(0, 20);
    }
    
    localStorage.setItem('calcHistory', JSON.stringify(calculationHistory));
    displayHistory();
}

/**
 * Load calculation history
 */
function loadCalcHistory() {
    try {
        const saved = localStorage.getItem('calcHistory');
        if (saved) {
            calculationHistory = JSON.parse(saved);
            displayHistory();
        }
    } catch (error) {
        console.error('Failed to load calc history:', error);
    }
}

/**
 * Display calculation history
 */
function displayHistory() {
    if (calculationHistory.length === 0) {
        historyList.innerHTML = '<div class="empty-history">No calculations yet</div>';
        return;
    }
    
    historyList.innerHTML = calculationHistory.map((calc, index) => `
        <div class="history-item" data-index="${index}">
            <div class="history-expr">${escapeHtml(calc.parsed)}</div>
            <div class="history-result">= ${formatNumber(calc.result)}</div>
            <div class="history-time">${formatTime(calc.timestamp)}</div>
        </div>
    `).join('');
    
    document.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            const calc = calculationHistory[index];
            calcInput.value = calc.original;
            calcExpression.textContent = calc.parsed;
            calcResult.textContent = formatNumber(calc.result);
        });
    });
}

/**
 * Clear calculation history
 */
function clearCalcHistory() {
    if (confirm('Clear all calculation history?')) {
        calculationHistory = [];
        localStorage.removeItem('calcHistory');
        displayHistory();
        showSuccess('✓ History cleared!');
    }
}

/**
 * Update statistics
 */
function updateStats() {
    document.getElementById('totalSearches').textContent = totalSearches;
    document.getElementById('historyCount').textContent = searchHistory.length;
    document.getElementById('resultsCount').textContent = currentResults.length;
    localStorage.setItem('totalSearches', totalSearches.toString());
}

/**
 * Image handling functions
 */
function handleImageSelect(e) {
    const file = e.target.files[0];
    if (file) processImage(file);
}

function processImage(file) {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        showError('Invalid file type. Please upload PNG, JPG, JPEG, GIF, or WEBP.');
        return;
    }
    
    if (file.size > 16 * 1024 * 1024) {
        showError('File too large. Maximum size is 16MB.');
        return;
    }
    
    selectedImage = file;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImg.src = e.target.result;
        imagePreview.style.display = 'block';
        searchInput.value = '';
    };
    reader.readAsDataURL(file);
    
    hideError();
}

function removeImage() {
    selectedImage = null;
    imageInput.value = '';
    imagePreview.style.display = 'none';
    previewImg.src = '';
}

function clearAll() {
    searchInput.value = '';
    removeImage();
    visionResults.style.display = 'none';
    resultsSection.style.display = 'none';
    hideError();
}

/**
 * Drag and drop handlers
 */
function handleDragOver(e) {
    e.preventDefault();
    if (e.dataTransfer.types.includes('Files') && currentMode === 'search') {
        dropZone.classList.add('active');
    }
}

function handleDragLeave(e) {
    if (e.target === dropZone) {
        dropZone.classList.remove('active');
    }
}

function handleDrop(e) {
    e.preventDefault();
    dropZone.classList.remove('active');
    
    if (currentMode !== 'search') return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        processImage(files[0]);
    } else {
        showError('Please drop an image file.');
    }
}

function handlePaste(e) {
    if (currentMode !== 'search') return;
    
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
            processImage(items[i].getAsFile());
            e.preventDefault();
            break;
        }
    }
}

/**
 * Utility functions
 */
function formatNumber(num) {
    if (typeof num !== 'number') return num;
    if (Math.abs(num) > 1e10 || (Math.abs(num) < 1e-10 && num !== 0)) {
        return num.toExponential(6);
    }
    return num.toLocaleString('en-US', { maximumFractionDigits: 10 });
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'flex';
    setTimeout(() => hideError(), 5000);
}

function hideError() {
    errorMessage.style.display = 'none';
}

function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.style.display = 'flex';
    setTimeout(() => hideSuccess(), 3000);
}

function hideSuccess() {
    successMessage.style.display = 'none';
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, (m) => map[m]);
}

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}