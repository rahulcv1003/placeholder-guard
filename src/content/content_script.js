/**
 * Main Content Script
 * Orchestrates detection and interception
 */

// Initialize components
const detector = new window.PlaceholderDetector();
const ui = new window.PlaceholderUI();

// Configuration
const CONFIG = {
    debounceMs: 800,
    minTextLength: 4
};

// State
let allowedNextSend = false; // If true, bypass checks one time
let typingTimer = null;

// Load settings
detector.loadSettings();

// --- Generic Input Monitoring ---

document.addEventListener('input', (e) => {
    const target = e.target;
    // Check if it's a text input
    if (target.isContentEditable || target.tagName === 'TEXTAREA' || (target.tagName === 'INPUT' && target.type === 'text')) {
        handleTyping(target);
    }
}, true);

function handleTyping(element) {
    if (typingTimer) clearTimeout(typingTimer);

    typingTimer = setTimeout(() => {
        const text = getTextFromElement(element);
        if (!text || text.length < CONFIG.minTextLength) return;

        const matches = detector.check(text);
        if (matches.length > 0) {
            ui.showToast(matches);
        }
    }, CONFIG.debounceMs);
}

function getTextFromElement(element) {
    if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
        return element.value;
    } else if (element.isContentEditable) {
        return element.innerText || element.textContent;
    }
    return '';
}


// --- Send Interception logic ---

const hostname = window.location.hostname;
const isGmail = hostname.includes('mail.google.com');
const isZoho = hostname.includes('mail.zoho.com');
const isWhatsApp = hostname.includes('web.whatsapp.com');

// Always listen for interactions, not just on specific domains
console.log('[PlaceholderGuard] Active on:', hostname);
setupSendInterceptor();

function setupSendInterceptor() {
    // We use capturing phase to intercept events before they reach the site's handlers
    document.addEventListener('keydown', handleGlobalKeydown, true);
    document.addEventListener('click', handleGlobalClick, true);
}

function handleGlobalKeydown(e) {
    // Check for Ctrl+Enter (Common shortcut) or Enter (WhatsApp/Chats)
    const isCtrlEnter = (e.ctrlKey || e.metaKey) && e.key === 'Enter';
    const isEnter = e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey;

    let isSendAction = false;

    // Platform specific overrides
    if (isWhatsApp && isEnter) {
        // WhatsApp send is generic Enter. Check if we are in the main composition area.
        const target = e.target;
        const editor = target.closest('[contenteditable="true"]');
        if (editor && (editor.getAttribute('role') === 'textbox' || editor.getAttribute('title') === 'Type a message')) {
            isSendAction = true;
        }
    }
    // Generic Ctrl+Enter is the standard for almost all email/form submissions
    else if (isCtrlEnter) {
        // Only trigger if we are inside a form field or contenteditable
        const target = e.target;
        if (target.isContentEditable || target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') {
            isSendAction = true;
        }
    }

    if (isSendAction) {
        interceptSend(e);
    }
}

function handleGlobalClick(e) {
    // Heuristic to find send buttons
    const target = e.target;

    // Walk up the tree to find button container
    let el = target;
    let isSendButton = false;

    // Limit depth
    let depth = 0;
    while (el && depth < 5) {
        if (checkIfSendButton(el)) {
            isSendButton = true;
            break;
        }
        el = el.parentElement;
        depth++;
    }

    if (isSendButton) {
        interceptSend(e);
    }
}

function checkIfSendButton(el) {
    if (!el) return false;

    // 1. Explicit Gmail catch
    if (isGmail) {
        if (el.role === 'button' && (el.innerText === 'Send' || el.getAttribute('aria-label')?.includes('Send'))) {
            return true;
        }
        if (el.getAttribute('data-tooltip')?.startsWith('Send')) return true;
    }

    // 2. Explicit WhatsApp catch
    if (isWhatsApp) {
        const label = el.getAttribute('aria-label');
        if (label === 'Send' || label === 'send') return true;
        if (el.querySelector('[data-icon="send"]')) return true;
        if (el.getAttribute('data-icon') === 'send') return true;
    }

    // 3. Generic & Zoho (Improved)
    // Many sites use BUTTON or INPUT[type=submit] or div[role=button]

    // Check Text Content (Case insensitive)
    const text = (el.innerText || el.value || '').trim().toLowerCase();
    const isSendText = text === 'send' || text === 'send now' || text === 'reply' || text === 'tweet' || text === 'post';

    if (isSendText) {
        // Ensure it looks like a button
        if (el.tagName === 'BUTTON') return true;
        if (el.tagName === 'INPUT' && (el.type === 'submit' || el.type === 'button')) return true;
        if (el.getAttribute('role') === 'button') return true;

        // Loose check for Zoho's div/span buttons if they have class likely to be a button
        if (el.className && typeof el.className === 'string' && (el.className.includes('btn') || el.className.includes('button'))) return true;
    }

    // Check ARIA labels
    const label = (el.getAttribute('aria-label') || '').toLowerCase();
    if (label === 'send' || label.includes('send message')) return true;

    // Check Title
    const title = (el.getAttribute('title') || '').toLowerCase();
    if (title === 'send') return true;

    // Zoho specific legacy check (keep just in case)
    if (isZoho && el.className && typeof el.className === 'string' && el.className.includes('SC_sc_sent')) return true;

    return false;
}

function interceptSend(e) {
    if (allowedNextSend) {
        allowedNextSend = false; // Reset for next time
        return; // Let it proceed
    }

    // Find the active editor text
    let content = '';
    let sourceElement = null;

    if (isGmail) {
        // Gmail: Find the active compose body. 
        const active = document.activeElement;
        if (active && active.isContentEditable && active.getAttribute('aria-label')?.includes('Message Body')) {
            content = active.innerText;
            sourceElement = active;
        } else {
            // Attempt: Query selector for the commonly used message body class
            const bodies = document.querySelectorAll('div[aria-label="Message Body"]');
            if (bodies.length > 0) {
                // Pick the last one (usually topmost) or one that is visible
                const targetBody = bodies[bodies.length - 1];
                content = targetBody.innerText;
                sourceElement = targetBody;
            }
        }
    }
    else if (isWhatsApp) {
        const editor = document.querySelector('div[contenteditable="true"][data-tab="10"]');
        if (editor) {
            content = editor.innerText;
            sourceElement = editor;
        }
        else {
            const focused = document.activeElement;
            if (focused && focused.isContentEditable) {
                content = focused.innerText;
                sourceElement = focused;
            }
        }
    }
    else if (isZoho) {
        const editor = document.querySelector('.ze_body'); // Legacy selector
        if (editor) {
            content = editor.innerText;
            sourceElement = editor;
        }
    }

    // Generic Fallback (Run if content is still empty)
    if (!content) {
        const focused = document.activeElement;
        if (focused) {
            if (focused.tagName === 'TEXTAREA' || (focused.tagName === 'INPUT' && focused.type === 'text')) {
                content = focused.value;
                sourceElement = focused; // Capture source
            } else if (focused.isContentEditable) {
                content = focused.innerText;
                sourceElement = focused; // Capture source
            }
        }

    }

    // Deep Fallback: Check inside iframes (for older editors like TinyMCE/CKEditor often used in enterprise apps)
    if (!content) {
        const frames = document.querySelectorAll('iframe');
        for (const frame of frames) {
            try {
                // contentDocument is only accessible for same-origin iframes
                const doc = frame.contentDocument;
                if (doc) {
                    const body = doc.body;
                    if (body && body.isContentEditable) {
                        content = body.innerText;
                        sourceElement = body; // Capture source
                        break;
                    }
                    const innerEditor = doc.querySelector('[contenteditable="true"], textarea');
                    if (innerEditor) {
                        content = innerEditor.value || innerEditor.innerText;
                        sourceElement = innerEditor; // Capture source
                        break;
                    }
                }
            } catch (e) {
                // Access denied (cross-origin), skip this frame
            }
        }
    }

    // Ultimate Fallback: Scan the current document for ANY visible large text editor
    if (!content) {
        const likely = findLikelyEditor();
        if (likely) {
            content = likely.text;
            sourceElement = likely.element;
        }
    }

    const matches = detector.check(content);

    if (matches.length > 0) {
        // Stop the send!
        e.preventDefault();
        e.stopImmediatePropagation();

        // Show Modal
        ui.showModal(matches,
            () => {
                // On Send Anyway:
                allowedNextSend = true;

                // Re-trigger the action?
                if (e.type === 'click') {
                    // Start a new click event to bypass listener? 
                    // No, since allowedNextSend is true, the next click will pass our interceptor.
                    e.target.click();
                } else if (e.type === 'keydown') {
                    // UX: Ask user to press again
                    alert("Overrides enabled. Please click Send or press Enter again.");
                }
            },
            () => {
                // On Undo/Cancel
            },
            (text) => {
                // On Navigate
                // Pass the captures sourceElement to help navigation
                navigateToPlaceholder(text, sourceElement);
            }
        );
    }
}

function navigateToPlaceholder(text, scopeElement) {
    if (!text) return;
    console.log('[PlaceholderGuard] Navigating to:', text);

    // 1. Try finding in the captured scope element first (Most precise)
    if (scopeElement) {
        if (scopeElement.tagName === 'INPUT' || scopeElement.tagName === 'TEXTAREA') {
            if (focusAndSelectInput(scopeElement, text)) return;
        } else if (scopeElement.isContentEditable) {
            if (findAndSelectText(scopeElement, text)) return;
        }
        else {
            // General container scan if we just captured a wrapper
            if (recursiveFind(scopeElement, text)) return;
        }
    }

    // 2. Fallback to global search if scope failed or wasn't provided
    const found = recursiveFind(document, text);

    if (!found) {
        // Last Ditch: If we are in an iframe, we might be running inside it?
        // No, content scripts run in all frames. 
        alert("Could not auto-scroll to text. Please check the editor manually.");
    }
}

function focusAndSelectInput(input, text) {
    try {
        const val = input.value || '';
        const index = val.toLowerCase().indexOf(text.toLowerCase());
        if (index !== -1) {
            input.focus();
            input.setSelectionRange(index, index + text.length);
            robustScroll(input);
            return true;
        }
    } catch (e) { console.error(e); }
    return false;
}

function robustScroll(element) {
    if (element.scrollIntoViewIfNeeded) {
        element.scrollIntoViewIfNeeded(true); // True = center if possible
    } else {
        element.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
}

function recursiveFind(root, text) {
    // 1. Try finding in the current document/root context (DOM Text Nodes)
    // Note: If root is an element, we search inside it.
    let doc = root.ownerDocument || root;
    // If root is document, use it.
    if (root.nodeType === 9) doc = root;

    if (findAndSelectText(root, text)) return true;

    // 2. Try finding in inputs/textareas in this context
    if (findInInputs(root, text)) return true;

    // 3. Recurse into iframes
    const frames = root.querySelectorAll('iframe');
    for (const frame of frames) {
        try {
            const doc = frame.contentDocument;
            if (doc) {
                if (recursiveFind(doc, text)) {
                    // Scroll the iframe itself into view if successful inside
                    robustScroll(frame);
                    return true;
                }
            }
        } catch (e) {
            // Cross-origin
        }
    }
    return false;
}

function findAndSelectText(root, text) {
    const doc = root.ownerDocument || root;
    // createTreeWalker(root, ...)
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    const lowerText = text.toLowerCase();

    let node;
    while (node = walker.nextNode()) {
        const val = node.nodeValue;
        const index = val.toLowerCase().indexOf(lowerText);

        if (index !== -1) {
            // Found it!
            // Ensure the parent is visible (not script/style)
            const parent = node.parentElement;
            if (parent.offsetParent === null && window.getComputedStyle(parent).display === 'none') continue;

            // Create selection
            const range = doc.createRange();
            range.setStart(node, index);
            range.setEnd(node, index + text.length);

            const sel = doc.defaultView.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);

            // Scroll into view
            // range.getBoundingClientRect() gives the exact position
            const rect = range.getBoundingClientRect();

            // Focus the window/element FIRST
            if (parent.isContentEditable) {
                parent.focus();
            }

            // TECHNIQUE: Temporary Span Injection
            // We wrap the text in a span, scroll to it, then unwrap.
            try {
                const span = document.createElement('span');
                span.id = 'pg-scroll-target';

                // Surround the specific text range
                range.surroundContents(span);

                // Scroll specifically to this span
                if (span.scrollIntoViewIfNeeded) {
                    span.scrollIntoViewIfNeeded(true);
                } else {
                    span.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'center' });
                }

                // Unwrap
                const textNode = span.firstChild;
                span.replaceWith(textNode);

                // Normalize parent
                parent.normalize();

                // Re-select the text
                const newRange = doc.createRange();
                newRange.selectNode(textNode);

                const sel = doc.defaultView.getSelection();
                sel.removeAllRanges();
                sel.addRange(newRange);

            } catch (e) {
                console.error("Scroll error:", e);
                // Fallback
                robustScroll(parent);
            }

            return true;
        }
    }
    return false;
}

function findInInputs(doc, text) {
    const inputs = doc.querySelectorAll('textarea, input[type="text"]');
    const lowerText = text.toLowerCase();

    for (const input of inputs) {
        // Skip hidden inputs
        if (input.offsetParent === null) continue;

        const val = input.value || '';
        const index = val.toLowerCase().indexOf(lowerText);

        if (index !== -1) {
            input.focus();
            input.setSelectionRange(index, index + text.length);
            robustScroll(input);
            return true;
        }
    }
    return false;
}

function findLikelyEditor() {
    // Try to find the main composition area by heuristic
    // 1. Look for contenteditable="true" or textareas
    const candidates = Array.from(document.querySelectorAll('[contenteditable="true"], textarea'));

    // 2. Filter for visible elements with some content
    const visibleCandidates = candidates.filter(el => {
        // Basic visibility check
        if (el.offsetParent === null) return false; // Hidden

        // Content check
        const text = el.value || el.innerText;
        return text && text.trim().length > 0;
    });

    if (visibleCandidates.length === 0) return '';

    // 3. Return the text of all visible candidates combined (safest approach)
    // Most pages only have one active compose window.
    if (visibleCandidates.length > 0) {
        // Return first valid or combine? 
        // For findLikelyEditor, we just return text mainly. 
        // But we need the element for sourceElement.
        // Let's just return the first one for now as a "best guess"
        return { text: visibleCandidates[0].value || visibleCandidates[0].innerText, element: visibleCandidates[0] };
    }
    return null;
}
