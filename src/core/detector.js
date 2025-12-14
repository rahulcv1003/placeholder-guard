/**
 * Core Placeholder Detection Logic
 * Can be used in both Content Script and Popup
 */
class PlaceholderDetector {
    constructor() {
        this.defaultPatterns = [
            // 1. Insert/Add Phrases
            "insert your name", "insert your age", "insert phone number",
            "insert email id", "insert your address",
            "insert date here", "insert time here", "insert link here", "insert url here",
            "insert details here", "insert title", "insert subject line", "insert amount",
            "insert project id", "insert company name", "insert designation",
            "insert reference number", "insert appropriate value",
            "insert the correct information", "insert missing fields",

            // 2. Replace/Update Phrases
            "replace with your name", "replace with correct date", "replace the number",
            "replace mobile number", "replace email address", "replace placeholders",
            "replace this text", "replace template values", "replace this with actual data",
            "replace as applicable", "replace dummy link", "replace your company details",
            "update this before sending", "update values as needed", "update with final numbers",
            "update link", "update mobile number", "update email", "update information",
            "update this section", "update before sharing", "will update this", "needs update",
            "replace contact number",

            // 3. Edit/Modify Phrases
            "edit as needed", "edit to match your situation", "edit according to context",
            "edit this part", "modify accordingly", "modify the details",
            "modify based on your requirements", "make necessary modifications",
            "adapt this line", "customize the message", "personalize this section",
            "rewrite this as appropriate", "adjust the wording", "adjust numbers as needed",
            "tailor this message", "refine this for clarity",

            // 4. Add Missing Information
            "add your details", "add missing info", "add appropriate text here",
            "add clarification", "add only if relevant", "add supporting documents",
            "add notes here", "add comments here", "add further explanation",
            "add context if necessary", "add your signature", "add attachments",
            "write something meaningful here", "add a conclusion here", "call-to-action goes here",

            // 5. Update Later / Status
            "to be updated", "to be filled", "tbd", "tba", "lorem ipsum", "dummy text",
            "xxx", "yyy",

            // 6. AI Instructions
            "feel free to adjust", "customize this section", "replace everything in brackets",
            "insert the correct values", "add your project specifics",
            "complete this before sending", "double-check this section", "ensure accuracy here",
            "provide additional context", "fill the placeholders",
            "swap this line with your own details",

            // 7. Missing Data Warnings
            "missing info", "missing field", "needs clarification", "provide more information",
            "incomplete section", "not yet finalized", "awaiting your input",
            "pending revision", "pending update", "pending approval", "not confirmed yet",

            // 8. Reminders/Fixes
            "check this before sending", "review and finalize", "double check details",
            "cross-check numbers", "review content", "proofread before sending",
            "verify accuracy", "validate information", "confirm details",
            "ensure this is correct", "look over this section",
            "fix this", "fix formatting", "fix grammar here", "correct this line",
            "correct placeholders", "clean up this section", "rewrite this part",
            "clarify this point", "enhance this", "improve wording",

            // 9. Specific Hidden Items & Common Phrases
            "your designation", "your role here", "insert relevant metrics",
            "insert financial values", "choose one option", "select the right template",
            "enter otp", "enter password",

            // 10. Legacy / Original Patterns (Restored)
            "update the link", "replace the mobile number", "replace mobile no",
            "replace phone number", "update phone number", "replace email id",
            "update email id", "update this later", "your name here",
            "add subject here", "insert link", "insert url",
            "insert name", "insert phone", "todo", "check this"
        ];

        // Case-insensitive regex patterns
        this.regexPatterns = [
            // Bracket placeholders: [INSERT TEXT], [NAME], [DATE], etc.
            /\[.*(insert|update|add|fill|name|number|email|phone|date|time|location|company|title|role|signature).*\]/i,
            // Generic bracket placeholder catch-all if necessary, but being specific is safer
            /\[.*(text|here|me).*\]/i,

            // Curly braces: {placeholder}, {your data}
            /\{(placeholder|your data|custom field|.*)\}/i,

            // Angle brackets: <YOUR NAME>, <TO BE FILLED>
            /<(your name|your details|to be filled)>/i,

            // Editorial "TK" (To Come)
            /\bTK\b/
        ];

        this.customPatterns = [];
    }

    /**
     * Load custom patterns from storage (async)
     */
    async loadSettings() {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            try {
                const result = await chrome.storage.sync.get(['customPhrases']);
                if (result.customPhrases) {
                    this.customPatterns = result.customPhrases.map(p => p.toLowerCase());
                }
            } catch (e) {
                console.error("Failed to load settings", e);
            }
        }
    }

    /**
     * Check text for placeholders
     * @param {string} text 
     * @returns {string[]} List of matched placeholders
     */
    check(text) {
        if (!text || text.length < 5) return [];

        const lowerText = text.toLowerCase();
        const matches = new Set();

        // Check simple patterns
        const allSimplePatterns = [...this.defaultPatterns, ...this.customPatterns];
        for (const pattern of allSimplePatterns) {
            if (lowerText.includes(pattern)) {
                matches.add(pattern);
            }
        }

        // Check regex patterns
        for (const regex of this.regexPatterns) {
            const match = text.match(regex);
            if (match) {
                matches.add(match[0]); // Add the actual matched text
            }
        }

        return Array.from(matches);
    }
}

// Export for node testing if module is defined
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PlaceholderDetector };
} else {
    // Make available globally for content script
    window.PlaceholderDetector = PlaceholderDetector;
}
