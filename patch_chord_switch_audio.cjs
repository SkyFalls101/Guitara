const fs = require('fs');
let code = fs.readFileSync('src/components/AnimatedChordSwitch.tsx', 'utf8');

code = code.replace(
  "import { playChordStrum, playMetronomeClick } from '../utils/audioSynth';",
  "import { playChordStrum, playMetronomeClick, initAudio } from '../utils/audioSynth';"
);

code = code.replace(
  'setSwitchCountdown(3);',
  'initAudio();\n      setSwitchCountdown(3);'
);

fs.writeFileSync('src/components/AnimatedChordSwitch.tsx', code);
console.log("Patched AnimatedChordSwitch");
