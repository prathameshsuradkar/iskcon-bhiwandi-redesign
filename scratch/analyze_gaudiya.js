const fs = require('fs');
const path = require('path');

const contentPath = 'C:\\Users\\Social Media\\.gemini\\antigravity\\brain\\24f217f2-665f-47af-897f-b8c323b7c843\\.system_generated\\steps\\3692\\content.md';
const content = fs.readFileSync(contentPath, 'utf8');

// Find all src="..." attributes
const srcRegex = /src="([^"]+?)"/g;
let match;
const srcs = new Set();
while ((match = srcRegex.exec(content)) !== null) {
  srcs.add(match[1]);
}

console.log("All image sources:");
Array.from(srcs).sort().forEach(s => {
  if (s.includes("gaudiya") || s.includes("logo") || s.includes("common")) {
    console.log(" - " + s);
  }
});

console.log("\n--- Card Contents ---");
const cardRegex = /<h5>(.*?)<\/h5><p>(.*?)<\/p>/g;
while ((match = cardRegex.exec(content)) !== null) {
  console.log(`Name: ${match[1]}`);
  console.log(`Text: ${match[2]}\n`);
}
