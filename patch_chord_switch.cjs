const fs = require('fs');
let code = fs.readFileSync('src/components/AnimatedChordSwitch.tsx', 'utf8');

// Add countdown state
code = code.replace(
  'const [isPlaying, setIsPlaying] = useState<boolean>(false);',
  'const [isPlaying, setIsPlaying] = useState<boolean>(false);\n  const [switchCountdown, setSwitchCountdown] = useState<number | null>(null);'
);

// Add useEffect
const useEffectStr = `
  useEffect(() => {
    if (switchCountdown === null) return;
    if (switchCountdown > 0) {
      const timer = setTimeout(() => setSwitchCountdown(switchCountdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setIsPlaying(true);
      setSwitchCountdown(null);
    }
  }, [switchCountdown]);
`;
code = code.replace(
  '// Metronome and animation interval timer',
  useEffectStr + '\n  // Metronome and animation interval timer'
);

// Update button onClick
code = code.replace(
  'const handleTogglePlay = () => {\n    setIsPlaying((prev) => !prev);\n  };',
  `const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      setSwitchCountdown(null);
    } else {
      setSwitchCountdown(3);
    }
  };`
);

// Add countdown overlay to VirtualFretboard
code = code.replace(
  'numFrets={6}',
  `numFrets={6}\n              overlayContent={\n                switchCountdown !== null ? (\n                  <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm rounded-2xl">\n                    <span className="text-8xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] animate-pulse">\n                      {switchCountdown > 0 ? switchCountdown : "GO!"}\n                    </span>\n                  </div>\n                ) : undefined\n              }`
);

fs.writeFileSync('src/components/AnimatedChordSwitch.tsx', code);
console.log("Patched AnimatedChordSwitch");
