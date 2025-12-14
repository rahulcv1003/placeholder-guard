const { PlaceholderDetector } = require('../src/core/detector.js');

const detector = new PlaceholderDetector();

const testCases = [
    { text: "This is a clean email.", expected: 0 },
    // 1. Insert/Add
    { text: "Please insert your name here.", expected: 1 },
    { text: "Insert date here: ", expected: 1 },
    { text: "Can you insert link here?", expected: 1 },
    // 2. Replace/Update
    { text: "Replace with your name.", expected: 1 },
    { text: "update this before sending please", expected: 1 },
    { text: "Will update this later.", expected: 1 },
    // 3. Edit/Modify
    { text: "Edit as needed.", expected: 1 },
    { text: "Modify based on your requirements.", expected: 1 },
    // 4. Add Missing Info
    { text: "Add your signature at the bottom.", expected: 1 },
    // 5. Update Later
    { text: "Value is TBD.", expected: 1 },
    { text: "This is dummy text.", expected: 1 },
    // 6. Common Template Placeholders
    { text: "Hello [NAME],", expected: 1 },
    { text: "Contact: [PHONE]", expected: 1 },
    { text: "Your code is {custom field}", expected: 1 }, // Regex
    { text: "Dear <YOUR NAME>", expected: 1 },
    // 7. AI Instructions
    { text: "Feel free to adjust this.", expected: 1 },
    { text: "Double-check this section.", expected: 1 },
    // 8. Missing Data
    { text: "Status: Pending revision", expected: 1 },
    // 9. Reminders
    { text: "Check this before sending.", expected: 1 },
    // 10. Fix Me
    { text: "fix this error", expected: 1 },
    // 11. Hidden items
    { text: "enter password to continue", expected: 1 },

    // Multiple matches
    { text: "Insert name and replace phone number", expected: 2 },

    // Case sensitivity
    { text: "INSERT YOUR ADDRESS", expected: 1 }
];

console.log("Running Detector Tests...\n");

let passed = 0;
let failed = 0;

testCases.forEach((tc, i) => {
    const matches = detector.check(tc.text);
    const success = matches.length === tc.expected || (matches.length > 0 && tc.expected > 0);

    if (success) {
        // console.log(`Test ${i + 1} PASSED: "${tc.text}" -> Found: ${matches.join(', ')}`);
        passed++;
    } else {
        console.error(`Test ${i + 1} FAILED: "${tc.text}"`);
        console.error(`  Expected ${tc.expected} matches, found ${matches.length}: ${JSON.stringify(matches)}`);
        failed++;
    }
});

console.log(`\nResults: ${passed} Passed, ${failed} Failed.`);

if (failed > 0) process.exit(1);
