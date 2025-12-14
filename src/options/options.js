// Saves options to chrome.storage
function saveOptions() {
    const customPhrases = document.getElementById('custom-phrases').value
        .split('\n')
        .map(s => s.trim())
        .filter(s => s.length > 0);

    chrome.storage.sync.set({
        customPhrases: customPhrases
    }, () => {
        const status = document.getElementById('status');
        status.style.display = 'block';
        setTimeout(() => {
            status.style.display = 'none';
        }, 2000);
    });
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restoreOptions() {
    chrome.storage.sync.get({
        customPhrases: []
    }, (items) => {
        document.getElementById('custom-phrases').value = items.customPhrases.join('\n');
    });
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);
