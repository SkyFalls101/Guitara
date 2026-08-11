const fs = require('fs');
let code = fs.readFileSync('src/utils/audioSynth.ts', 'utf8');
if (!code.includes('export function initAudio()')) {
  code = code.replace(
    'export function calculateNoteFrequency',
    'export function initAudio() {\n  getAudioContext();\n}\n\nexport function calculateNoteFrequency'
  );
  fs.writeFileSync('src/utils/audioSynth.ts', code);
  console.log("Patched audioSynth.ts");
} else {
  console.log("Already patched");
}
