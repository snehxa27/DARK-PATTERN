document.addEventListener('DOMContentLoaded', function() {
  const scanBtn = document.getElementById('scan-btn');
  const rescanBtn = document.getElementById('rescan-btn');
  const loader = document.getElementById('loader');
  const initialState = document.getElementById('initial-state');
  const resultsArea = document.getElementById('results-area');
  const scoreCircle = document.getElementById('score-circle');
  const riskLabel = document.getElementById('risk-label');
  const patternList = document.getElementById('pattern-list');

  async function performScan() {
    scanBtn.disabled = true;
    loader.style.display = 'block';

    try {
      // 1. Get the current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // 2. Inject and execute a script to get the page text
      // We do this via the scripting API
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          return {
            text: document.body.innerText,
            url: window.location.href
          };
        }
      });

      const pageData = results[0].result;
      
      // 3. Send to local backend
      const response = await fetch('http://localhost:5001/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pageData.text })
      });

      if (!response.ok) throw new Error('Backend unreachable. Ensure Flask is running on port 5001.');

      const data = await response.json();

      // 4. Update UI
      initialState.style.display = 'none';
      resultsArea.style.display = 'block';
      
      scoreCircle.innerText = Math.round(data.ethics_score * 100);
      scoreCircle.className = 'score-circle ' + (data.risk_level === 'High' ? 'red' : 'green');
      riskLabel.innerText = data.risk_level.toUpperCase() + ' RISK';
      riskLabel.style.color = data.risk_level === 'High' ? '#ef4444' : '#10b981';

      patternList.innerHTML = '';
      if (data.patterns_detected.length > 0) {
        data.patterns_detected.slice(0, 3).forEach((pattern, i) => {
          const item = document.createElement('div');
          item.className = 'pattern-item';
          item.style.animationDelay = (i * 0.1) + 's';
          item.innerHTML = `<span>⚠️</span> <span>${pattern}</span>`;
          patternList.appendChild(item);
        });
      } else {
        patternList.innerHTML = '<div class="pattern-item"><span>✅</span> <span>No Patterns Found</span></div>';
      }

      // 5. Send results to content script to highlight on page
      chrome.tabs.sendMessage(tab.id, {
        action: 'HIGHLIGHT_PATTERNS',
        matches: data.detected_signals
      });

    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      scanBtn.disabled = false;
      loader.style.display = 'none';
    }
  }

  scanBtn.addEventListener('click', performScan);
  rescanBtn.addEventListener('click', performScan);
});
