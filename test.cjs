const fs = require('fs');
let code = fs.readFileSync('src/components/VirtualFretboard.tsx', 'utf8');
console.log(code.includes("overlayContent"));
