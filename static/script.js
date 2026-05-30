/**
 * NeuralClass - NLP Text Classification System Dashboard Controller
 * Vanilla JS Implementation with simulated deep learning inference,
 * analytics compilation, localStorage logging, and theme orchestration.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // DOM Elements Selection
  // ==========================================================================
  const body = document.body;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleIcon = themeToggleBtn.querySelector('i');
  const themeToggleText = themeToggleBtn.querySelector('span');
  
  const textInput = document.getElementById('text-input');
  const clearBtn = document.getElementById('clear-btn');
  const charCountEl = document.getElementById('char-count');
  const wordBadgeEl = document.getElementById('word-badge');
  const readTimeEl = document.getElementById('read-time');
  
  const predictBtn = document.getElementById('predict-btn');
  const resetBtn = document.getElementById('reset-btn');
  
  // State Containers
  const stateEmpty = document.getElementById('state-empty');
  const stateLoading = document.getElementById('state-loading');
  const stateSuccess = document.getElementById('state-success');
  const stateError = document.getElementById('state-error');
  
  // Results Elements
  const resultBadge = document.getElementById('result-badge');
  const resultClassName = document.getElementById('result-class-name');
  const resultConfidenceNum = document.getElementById('result-confidence-num');
  const detailProgressText = document.getElementById('detail-progress-text');
  const resultProgressFill = document.getElementById('result-progress-fill');
  const scoreValueCircle = document.getElementById('score-circle');
  const copyResultBtn = document.getElementById('copy-result-btn');
  const errorRetryBtn = document.getElementById('error-retry-btn');
  const errorMessageText = document.getElementById('error-message-text');
  const loadingSubtext = document.getElementById('loading-subtext');
  
  // Statistics Elements
  const statsTotal = document.getElementById('stats-total');
  const statsConfidence = document.getElementById('stats-confidence');
  const statsLast = document.getElementById('stats-last');
  
  // History Elements
  const historySearch = document.getElementById('history-search');
  const downloadCsvBtn = document.getElementById('download-csv-btn');
  const clearHistoryBtn = document.getElementById('clear-history-btn');
  const historyTbody = document.getElementById('history-tbody');
  
  // Connection and API Controls
  const backendToggle = document.getElementById('backend-toggle');
  const apiStatusText = document.getElementById('api-status-text');
  const copyToast = document.getElementById('copy-toast');
  const toastText = document.getElementById('toast-text');

  // ==========================================================================
  // App State Initialization
  // ==========================================================================
  let historyLogs = [];
  let currentPrediction = null;

  // Set default settings
  const defaultStats = {
    total: 0,
    sumConfidence: 0,
    lastLabel: '-'
  };

  // Load from LocalStorage
  const loadLocalStorage = () => {
    try {
      const savedHistory = localStorage.getItem('nlp_prediction_history');
      if (savedHistory) {
        historyLogs = JSON.parse(savedHistory);
      }
      
      const theme = localStorage.getItem('nlp_dashboard_theme') || 'dark';
      setTheme(theme);
    } catch (e) {
      console.error('Failed to load local storage:', e);
      setTheme('dark');
    }
  };

  // ==========================================================================
  // Theme Management
  // ==========================================================================
  const setTheme = (theme) => {
    if (theme === 'light') {
      body.setAttribute('data-theme', 'light');
      themeToggleIcon.className = 'fa-solid fa-sun';
      themeToggleText.textContent = 'Light Mode';
      localStorage.setItem('nlp_dashboard_theme', 'light');
    } else {
      body.setAttribute('data-theme', 'dark');
      themeToggleIcon.className = 'fa-solid fa-moon';
      themeToggleText.textContent = 'Dark Mode';
      localStorage.setItem('nlp_dashboard_theme', 'dark');
    }
  };

  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = body.getAttribute('data-theme');
    setTheme(currentTheme === 'light' ? 'dark' : 'light');
  });

  // ==========================================================================
  // Input Analysis (Word Count, Char Count, Read Time)
  // ==========================================================================
  const updateInputAnalysis = () => {
    const text = textInput.value;
    const charCount = text.length;
    charCountEl.textContent = `${charCount} / 2000`;
    
    // Word counting (regex handling consecutive white spaces)
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    wordBadgeEl.textContent = `${words} Word${words === 1 ? '' : 's'}`;
    
    // Read time estimator (200 words per minute average reading speed)
    const readTimeSeconds = Math.max(Math.round((words / 200) * 60), 0);
    readTimeEl.textContent = readTimeSeconds > 0 ? `${readTimeSeconds}s` : '0s';
  };

  textInput.addEventListener('input', updateInputAnalysis);
  
  clearBtn.addEventListener('click', () => {
    textInput.value = '';
    updateInputAnalysis();
    textInput.focus();
  });

  // ==========================================================================
  // API Controller & Prediction Engine
  // ==========================================================================
  
  // Transition dashboard result view to a specific state
  const setCardState = (state) => {
    stateEmpty.classList.remove('active');
    stateLoading.classList.remove('active');
    stateSuccess.classList.remove('active');
    stateError.classList.remove('active');
    
    if (state === 'empty') stateEmpty.classList.add('active');
    if (state === 'loading') stateLoading.classList.add('active');
    if (state === 'success') stateSuccess.classList.add('active');
    if (state === 'error') stateError.classList.add('active');
  };

  // Mock server response delay
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // Simulates a backend classification of text based on key NLP triggers
  const getMockPrediction = async (text) => {
    await delay(1200); // Simulate network latency and GRU matrix calculation
    
    const lowercaseText = text.toLowerCase();
    
    // Simple heuristic-based classifier simulating deep NLP
    const spamKeywords = [
      'winner', 'prize', 'free', 'claim', 'money', 'act now', 'urgent', 'bitcoin',
      'lottery', 'reward', 'cash', 'gift', 'subscribe', 'click here', 'guaranteed',
      'viagra', 'credit card', 'inherit', 'bank details', 'millions', 'selected'
    ];
    
    const negativeKeywords = [
      'terrible', 'worst', 'hate', 'bad', 'disappointed', 'fail', 'broken', 'angry',
      'annoyed', 'useless', 'garbage', 'horrible', 'waste', 'ugly', 'scam'
    ];

    const positiveKeywords = [
      'awesome', 'great', 'love', 'fantastic', 'excellent', 'happy', 'perfect',
      'wonderful', 'amazing', 'beautiful', 'solved', 'helpful', 'success'
    ];
    
    // Heuristics calculation
    let spamCount = 0;
    spamKeywords.forEach(word => { if (lowercaseText.includes(word)) spamCount += 2; });
    
    let negativeCount = 0;
    negativeKeywords.forEach(word => { if (lowercaseText.includes(word)) negativeCount += 1; });
    
    let positiveCount = 0;
    positiveKeywords.forEach(word => { if (lowercaseText.includes(word)) positiveCount += 1; });
    
    let prediction = 'Ham';
    let confidence = 0.5;
    
    // Determine label and confidence based on model simulation
    if (spamCount > 0) {
      prediction = 'Spam';
      // High count yields higher confidence
      confidence = Math.min(0.7 + (spamCount * 0.05) + (Math.random() * 0.05), 0.99);
    } else if (negativeCount > positiveCount) {
      prediction = 'Negative';
      confidence = Math.min(0.65 + ((negativeCount - positiveCount) * 0.08) + (Math.random() * 0.05), 0.98);
    } else if (positiveCount > negativeCount) {
      prediction = 'Positive';
      confidence = Math.min(0.65 + ((positiveCount - negativeCount) * 0.08) + (Math.random() * 0.05), 0.99);
    } else {
      // Neutral / General
      prediction = 'Ham';
      confidence = 0.55 + (Math.random() * 0.15);
    }
    
    return {
      prediction,
      confidence: parseFloat(confidence.toFixed(4))
    };
  };

  // Perform classification
  const performClassification = async () => {
    const text = textInput.value.trim();
    if (!text) {
      // Flash textarea to alert user
      textInput.focus();
      textInput.style.borderColor = 'var(--error-color)';
      setTimeout(() => {
        textInput.style.borderColor = '';
      }, 800);
      return;
    }
    
    setCardState('loading');
    
    // Dynamic loader comments
    const stages = [
      'Tokenizing text sequences...',
      'Mapping words to vocabulary dictionary...',
      'Padding sequences for GRU input shape...',
      'Processing recurrent layers (GRU step forward)...',
      'Computing prediction logits...'
    ];
    
    let stageIdx = 0;
    const stageTimer = setInterval(() => {
      if (stageIdx < stages.length) {
        loadingSubtext.textContent = stages[stageIdx++];
      }
    }, 250);

    try {
      let result;
      
      if (backendToggle.checked) {
        // Run Simulated Mock prediction
        result = await getMockPrediction(text);
      } else {
        // Attempt Real API Request - POST /predict
        // Developer can override this endpoint with their active FastAPI / Flask server
        const response = await fetch('/predict', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ text: text })
        });
        
        if (!response.ok) {
          throw new Error(`HTTP Error Status: ${response.status}`);
        }
        
        result = await response.json();
      }
      
      clearInterval(stageTimer);
      displayResult(result, text);
      
    } catch (error) {
      clearInterval(stageTimer);
      console.error('Classification Error:', error);
      errorMessageText.textContent = `Model Execution Failed: ${error.message || 'Cannot establish connection to prediction server. Verify server status and network routing configurations.'}`;
      setCardState('error');
    }
  };

  // Display result panel
  const displayResult = (result, originalText) => {
    currentPrediction = result;
    
    // Label categorization settings
    const isSpam = result.prediction.toLowerCase() === 'spam' || result.prediction.toLowerCase() === 'negative';
    const cleanLabel = result.prediction;
    const confidencePct = (result.confidence * 100).toFixed(2);
    
    // Set success variables
    resultClassName.textContent = cleanLabel;
    resultConfidenceNum.textContent = `${Math.round(confidencePct)}%`;
    detailProgressText.textContent = `${confidencePct}%`;
    
    // Adjust badge layout
    resultBadge.textContent = cleanLabel;
    if (isSpam) {
      resultBadge.className = 'prediction-badge spam';
    } else {
      resultBadge.className = 'prediction-badge ham';
    }
    
    // Transition to Success card
    setCardState('success');
    
    // Trigger progress animations after DOM elements transition
    setTimeout(() => {
      // 1. Circular progress stroke offset: (264 is perimeter. Offset is proportional)
      const perimeter = 264;
      const offset = perimeter - (perimeter * result.confidence);
      scoreValueCircle.style.strokeDashoffset = offset;
      
      // Color circular bar based on labels
      if (isSpam) {
        scoreValueCircle.style.stroke = 'var(--error-color)';
      } else {
        scoreValueCircle.style.stroke = 'var(--success-color)';
      }
      
      // 2. Horizontal progress bar width
      resultProgressFill.style.width = `${confidencePct}%`;
      if (isSpam) {
        resultProgressFill.style.background = 'var(--error-gradient)';
      } else {
        resultProgressFill.style.background = 'var(--secondary-gradient)';
      }
    }, 50);

    // Save item to history list
    const logItem = {
      id: Date.now(),
      timestamp: new Date().toLocaleString(),
      textSnippet: originalText,
      label: cleanLabel,
      confidence: result.confidence
    };
    
    historyLogs.unshift(logItem);
    saveHistoryToLocalStorage();
    renderHistoryTable();
    updateAnalytics();
  };

  // Trigger classification actions
  predictBtn.addEventListener('click', performClassification);
  errorRetryBtn.addEventListener('click', performClassification);

  // Reset Dashboard Form
  const resetDashboard = () => {
    textInput.value = '';
    updateInputAnalysis();
    setCardState('empty');
    currentPrediction = null;
    showToast('Dashboard input form has been cleared.');
  };

  resetBtn.addEventListener('click', resetDashboard);

  // ==========================================================================
  // Statistics & Analytics Panel
  // ==========================================================================
  const updateAnalytics = () => {
    if (historyLogs.length === 0) {
      statsTotal.textContent = '0';
      statsConfidence.textContent = '0%';
      statsLast.textContent = '-';
      statsLast.style.color = 'var(--text-primary)';
      return;
    }
    
    const total = historyLogs.length;
    const sumConfidence = historyLogs.reduce((acc, curr) => acc + curr.confidence, 0);
    const avgConfidence = ((sumConfidence / total) * 100).toFixed(1);
    const lastLabel = historyLogs[0].label;
    
    // Populate stats
    statsTotal.textContent = total;
    statsConfidence.textContent = `${avgConfidence}%`;
    statsLast.textContent = lastLabel;
    
    // Dynamic color coding for statistics
    const isLastSpam = lastLabel.toLowerCase() === 'spam' || lastLabel.toLowerCase() === 'negative';
    statsLast.style.color = isLastSpam ? 'var(--error-color)' : 'var(--success-color)';
  };

  // ==========================================================================
  // History Logs & Table Actions
  // ==========================================================================
  const saveHistoryToLocalStorage = () => {
    try {
      localStorage.setItem('nlp_prediction_history', JSON.stringify(historyLogs));
    } catch (e) {
      console.error('Failed to write history to local storage:', e);
    }
  };

  // Renders the logs table rows
  const renderHistoryTable = (filteredLogs = null) => {
    const data = filteredLogs || historyLogs;
    
    if (data.length === 0) {
      historyTbody.innerHTML = `
        <tr class="empty-table-row">
          <td colspan="4">
            <div class="table-empty-state">
              <i class="fa-regular fa-folder-open"></i>
              <p>${historySearch.value ? 'No logs match your search filter queries.' : 'No predictions compiled in active session. Trigger classification above.'}</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }
    
    historyTbody.innerHTML = data.map(item => {
      const isSpam = item.label.toLowerCase() === 'spam' || item.label.toLowerCase() === 'negative';
      const badgeClass = isSpam ? 'history-badge spam' : 'history-badge ham';
      const scorePct = (item.confidence * 100).toFixed(1);
      
      // Escape text snippet to prevent HTML injection
      const escapedSnippet = item.textSnippet
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
      
      return `
        <tr data-id="${item.id}">
          <td><i class="fa-regular fa-clock text-muted" style="margin-right: 6px;"></i> ${item.timestamp}</td>
          <td>
            <div class="table-text-snippet" title="${escapedSnippet}">
              ${escapedSnippet}
            </div>
          </td>
          <td><span class="${badgeClass}">${item.label}</span></td>
          <td><strong>${scorePct}%</strong></td>
        </tr>
      `;
    }).join('');
  };

  // Filter logs via Search Bar
  historySearch.addEventListener('input', () => {
    const query = historySearch.value.trim().toLowerCase();
    if (!query) {
      renderHistoryTable();
      return;
    }
    
    const filtered = historyLogs.filter(item => 
      item.textSnippet.toLowerCase().includes(query) || 
      item.label.toLowerCase().includes(query) || 
      item.timestamp.toLowerCase().includes(query)
    );
    renderHistoryTable(filtered);
  });

  // Clear all log items
  clearHistoryBtn.addEventListener('click', () => {
    if (historyLogs.length === 0) return;
    
    if (confirm('Are you sure you want to delete all historical logs and reset statistics? This action is irreversible.')) {
      historyLogs = [];
      saveHistoryToLocalStorage();
      renderHistoryTable();
      updateAnalytics();
      showToast('All classification logs successfully purged.');
    }
  });

  // Download logs history as CSV formatted file
  downloadCsvBtn.addEventListener('click', () => {
    if (historyLogs.length === 0) {
      showToast('No logged data available for CSV export.');
      return;
    }
    
    // CSV Header row
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Timestamp,Text Snippet,Prediction Label,Confidence\n";
    
    historyLogs.forEach(item => {
      // Escape inner quotes and wrap values in quotes
      const cleanSnippet = item.textSnippet.replace(/"/g, '""');
      const cleanTimestamp = item.timestamp.replace(/"/g, '""');
      
      csvContent += `"${cleanTimestamp}","${cleanSnippet}","${item.label}","${item.confidence}"\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    
    const dateStamp = new Date().toISOString().slice(0,10);
    link.setAttribute("download", `NLP_Predictions_Report_${dateStamp}.csv`);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Inference data report exported as CSV!');
  });

  // ==========================================================================
  // Clipboard Copy Action
  // ==========================================================================
  copyResultBtn.addEventListener('click', () => {
    if (!currentPrediction) return;
    
    const textToCopy = `Text Input Analysis Report:
---------------------------------------------
Model Classify  : ${currentPrediction.prediction}
Model Confidence: ${(currentPrediction.confidence * 100).toFixed(2)}%
Pipeline Engine : GRU recurrent neural network
Platform Model  : gru_model.keras v1.0
---------------------------------------------`;

    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        showToast('Classification report successfully copied to clipboard!');
      })
      .catch(err => {
        console.error('Failed to copy to clipboard:', err);
        showToast('Error: Clipboard copy permission denied.');
      });
  });

  // ==========================================================================
  // Toast Alerts & Notification Banner
  // ==========================================================================
  const showToast = (message) => {
    toastText.textContent = message;
    copyToast.classList.add('active');
    
    setTimeout(() => {
      copyToast.classList.remove('active');
    }, 3200);
  };

  // ==========================================================================
  // Toggle Switch Connections
  // ==========================================================================
  backendToggle.addEventListener('change', () => {
    if (backendToggle.checked) {
      apiStatusText.textContent = 'Simulated Backend';
      showToast('API controller redirected to offline GRU simulation pipeline.');
    } else {
      apiStatusText.textContent = 'REST Endpoint: /predict';
      showToast('API controller bound to network endpoint. Launch your backend web-server.');
    }
  });

  // ==========================================================================
  // Button Click Ripple Visual Effect
  // ==========================================================================
  const initializeButtonRipples = () => {
    const buttons = document.querySelectorAll('.ripple');
    
    buttons.forEach(button => {
      button.addEventListener('click', function(e) {
        // Capture exact tap coordinates
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Spawn ripple circle
        const ripple = document.createElement('span');
        ripple.className = 'ripple-element';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        
        this.appendChild(ripple);
        
        // Purge element after animation completes
        setTimeout(() => {
          ripple.remove();
        }, 600);
      });
    });
  };

  // ==========================================================================
  // Kickstart & Setup
  // ==========================================================================
  loadLocalStorage();
  renderHistoryTable();
  updateAnalytics();
  initializeButtonRipples();
});

// Modal toggle helper exported to window scope for easy HTML onclick access
window.toggleModal = (modalId) => {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.toggle('active');
  }
};
