const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeSessions.tsx', 'utf8');

code = code.replace(
  "import { playGuitarNote, playMetronomeClick } from '../utils/audioSynth';",
  "import { playGuitarNote, playMetronomeClick, initAudio } from '../utils/audioSynth';"
);

code = code.replace(
  'setSpiderCountdown(3);',
  'initAudio();\n                            setSpiderCountdown(3);'
);

fs.writeFileSync('src/components/PracticeSessions.tsx', code);
console.log("Patched PracticeSessions");
