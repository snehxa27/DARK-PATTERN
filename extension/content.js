// content.js - Scans and highlights text on the page

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'HIGHLIGHT_PATTERNS') {
    highlightPatterns(request.matches);
  }
});

function highlightPatterns(matches) {
  if (!matches || matches.length === 0) return;

  // We want to avoid highlighting things twice
  const existing = document.querySelectorAll('.lumina-highlight');
  existing.forEach(el => {
    const parent = el.parentNode;
    parent.replaceChild(document.createTextNode(el.innerText), el);
    parent.normalize();
  });

  // Sort matches by start position in reverse so we don't mess up indices
  // However, simple string replacement is safer for dynamic DOM
  matches.forEach(match => {
    const phrase = match.phrase;
    wrapText(document.body, phrase, match);
  });
  
  showFlashNotification(matches.length);
}

function wrapText(element, phrase, match) {
  if (element.hasAttribute && element.hasAttribute('data-lumina-ignore')) return;
  
  const nodes = element.childNodes;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];

    if (node.nodeType === 3) { // Text node
      const text = node.nodeValue;
      const index = text.toLowerCase().indexOf(phrase.toLowerCase());

      if (index >= 0) {
        const span = document.createElement('span');
        span.className = 'lumina-highlight ' + (match.strength === 'Strong' ? 'lumina-strong' : 'lumina-moderate');
        span.title = `Lumina Alert: ${match.signal} - ${match.why_it_matters}`;
        
        const before = text.substring(0, index);
        const middle = text.substring(index, index + phrase.length);
        const after = text.substring(index + phrase.length);

        node.nodeValue = before;
        span.textContent = middle;
        
        const afterNode = document.createTextNode(after);
        node.parentNode.insertBefore(span, node.nextSibling);
        node.parentNode.insertBefore(afterNode, span.nextSibling);
      }
    } else if (node.nodeType === 1 && node.childNodes && !/(script|style|textarea|input)/i.test(node.tagName)) {
      wrapText(node, phrase, match);
    }
  }
}

function showFlashNotification(count) {
  const note = document.createElement('div');
  note.className = 'lumina-notification';
  note.innerHTML = `
    <div class="lumina-note-icon">🛡️</div>
    <div>
      <div style="font-weight:bold; font-size:14px;">Lumina Audit Complete</div>
      <div style="font-size:12px; opacity:0.8;">Identified ${count} deceptive patterns on this page.</div>
    </div>
  `;
  document.body.appendChild(note);
  
  setTimeout(() => {
    note.style.opacity = '1';
    note.style.transform = 'translateY(0)';
  }, 100);

  setTimeout(() => {
    note.style.opacity = '0';
    note.style.transform = 'translateY(20px)';
    setTimeout(() => note.remove(), 500);
  }, 4000);
}

// Inject floating shield on load
(function init() {
  const shield = document.createElement('div');
  shield.id = 'lumina-floating-shield';
  shield.innerHTML = '🛡️';
  shield.title = 'Lumina Investigator Active';
  document.body.appendChild(shield);
})();
