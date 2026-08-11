const fs = require('fs');
let code = fs.readFileSync('src/components/VirtualFretboard.tsx', 'utf8');

// find the start of the Main Fretboard Graphic
const searchStr = '{/* Main Fretboard Graphic */}';
const targetIndex = code.indexOf(searchStr);

if (targetIndex > -1) {
  const insertStr = '{overlayContent}\n          ';
  const newCode = code.slice(0, targetIndex + searchStr.length) + '\n          ' + insertStr + code.slice(targetIndex + searchStr.length);
  fs.writeFileSync('src/components/VirtualFretboard.tsx', newCode);
  console.log("Patched VirtualFretboard");
} else {
  console.log("Could not find insertion point");
}
