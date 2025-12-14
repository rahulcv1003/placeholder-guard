/**
 * UI Manager for Placeholder Guard
 * Handles non-blocking Toasts and blocking Modals
 */
class PlaceholderUI {
  constructor() {
    this.rootId = 'placeholder-guard-root';
    this.shadowRoot = null;
    this.ensureRoot();
  }

  ensureRoot() {
    let host = document.getElementById(this.rootId);
    if (!host) {
      host = document.createElement('div');
      host.id = this.rootId;
      host.style.position = 'fixed';
      host.style.top = '0';
      host.style.left = '0';
      host.style.zIndex = '2147483647'; // Max z-index
      host.style.pointerEvents = 'none'; // Let clicks pass through container
      document.body.appendChild(host);
      this.shadowRoot = host.attachShadow({ mode: 'open' });
      this.injectStyles();
    } else {
      this.shadowRoot = host.shadowRoot;
    }
  }

  injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .pg-toast {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #fff;
        border-left: 5px solid #ffcc00;
        padding: 12px 20px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        border-radius: 4px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 14px;
        color: #333;
        display: flex;
        align-items: center;
        gap: 10px;
        pointer-events: auto;
        opacity: 0;
        transform: translateY(10px);
        transition: opacity 0.3s, transform 0.3s;
        z-index: 10000;
      }
      .pg-toast.visible {
        opacity: 1;
        transform: translateY(0);
      }
      .pg-warning-icon {
        font-size: 18px;
      }
      
      /* Modal Styles */
      .pg-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        pointer-events: auto;
        z-index: 20000;
      }
      .pg-modal {
        background: white;
        padding: 24px;
        border-radius: 8px;
        width: 400px;
        max-width: 90%;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .pg-modal-header {
        font-size: 18px;
        font-weight: 600;
        margin-bottom: 16px;
        color: #d93025;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .pg-match-list {
        background: #f8f9fa;
        padding: 12px;
        border-radius: 4px;
        margin-bottom: 20px;
        max-height: 150px;
        overflow-y: auto;
        border: 1px solid #e1e4e8;
      }
      .pg-match-item {
        color: #d93025;
        font-family: monospace;
        margin-bottom: 4px;
        display: block;
        padding: 4px 8px;
        border-radius: 4px;
        cursor: pointer;
        transition: background 0.2s;
      }
      .pg-match-item:hover {
        background: #ffebeb;
        text-decoration: underline;
      }
      .pg-modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
      }
      .pg-btn {
        padding: 8px 16px;
        border-radius: 4px;
        border: none;
        cursor: pointer;
        font-weight: 500;
        font-size: 14px;
        transition: background 0.2s;
      }
      .pg-btn-secondary {
        background: #f1f3f4;
        color: #3c4043;
      }
      .pg-btn-secondary:hover {
        background: #e8eaed;
      }
      .pg-btn-primary {
        background: #d93025;
        color: white;
      }
      .pg-btn-primary:hover {
        background: #b31412;
      }
      .pg-btn-text {
        background: transparent;
        color: #5f6368;
      }
      .pg-btn-text:hover {
        color: #202124;
      }
    `;
    this.shadowRoot.appendChild(style);
  }

  /**
   * Show a non-blocking toast warning
   * @param {string[]} matches 
   */
  showToast(matches) {
    this.ensureRoot();

    // Remove existing toast if any
    const existing = this.shadowRoot.querySelector('.pg-toast');
    if (existing) existing.remove();

    if (matches.length === 0) return;

    const toast = document.createElement('div');
    toast.className = 'pg-toast';
    toast.innerHTML = `
      <span class="pg-warning-icon">⚠️</span>
      <div>
        <strong>Placeholder phrase detected:</strong>
        <span style="color: #d93025;">"${matches[0]}"</span>
        ${matches.length > 1 ? `<span>+${matches.length - 1} more</span>` : ''}
      </div>
    `;

    this.shadowRoot.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => toast.classList.add('visible'));

    // Auto dismiss after 5 seconds
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }

  /**
   * Show a blocking modal
   * @param {string[]} matches 
   * @param {Function} onSend 
   * @param {Function} onCancel
   * @param {Function} onNavigate - Callback when a match is clicked
   */
  showModal(matches, onSend, onCancel, onNavigate) {
    this.ensureRoot();

    const overlay = document.createElement('div');
    overlay.className = 'pg-modal-overlay';

    // Create list items with data-match attribute
    const listItems = matches.map((m, index) =>
      `<div class="pg-match-item" data-match="${m.replace(/"/g, '&quot;')}" role="button" tabindex="0">
                • "${m}" <span style="font-size: 11px; color: #999; margin-left: 8px;">(Click to find)</span>
             </div>`
    ).join('');

    overlay.innerHTML = `
      <div class="pg-modal">
        <div class="pg-modal-header">
          <span>⚠️</span> It looks like you still have placeholder text:
        </div>
        <div class="pg-match-list">
          ${listItems}
        </div>
        <p style="margin-bottom: 20px; color: #5f6368;">Are you sure you want to send?</p>
        <div class="pg-modal-actions">
           <button class="pg-btn pg-btn-text" id="pg-send-anyway-btn">Send anyway</button>
           <button class="pg-btn pg-btn-primary" id="pg-review-btn">Review message</button>
        </div>
      </div>
    `;

    this.shadowRoot.appendChild(overlay);

    // Bind events
    overlay.querySelector('#pg-review-btn').onclick = () => {
      overlay.remove();
      onCancel();
    };

    overlay.querySelector('#pg-send-anyway-btn').onclick = () => {
      overlay.remove();
      onSend();
    };

    // Bind click events for navigation
    const items = overlay.querySelectorAll('.pg-match-item');
    items.forEach(item => {
      item.onclick = (e) => {
        const text = item.getAttribute('data-match');
        if (onNavigate) {
          // Remove the overlay FIRST to allow focus to return to the document
          overlay.remove();

          // Small delay to allow browser to process focus change/overlay removal
          setTimeout(() => {
            onNavigate(text);
          }, 50);
        }
      };
    });
  }
}

window.PlaceholderUI = PlaceholderUI;
