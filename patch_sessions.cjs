const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeSessions.tsx', 'utf8');

// Add state
code = code.replace(
  'const [isSpiderRunning, setIsSpiderRunning] = useState<boolean>(false);',
  'const [isSpiderRunning, setIsSpiderRunning] = useState<boolean>(false);\n  const [spiderCountdown, setSpiderCountdown] = useState<number | null>(null);'
);

// Add useEffect
const useEffectStr = `
  useEffect(() => {
    if (spiderCountdown === null) return;
    if (spiderCountdown > 0) {
      const timer = setTimeout(() => setSpiderCountdown(spiderCountdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setIsSpiderRunning(true);
      setSpiderCountdown(null);
    }
  }, [spiderCountdown]);
`;
code = code.replace(
  '// Metronome & Player Interval for Spider',
  useEffectStr + '\n  // Metronome & Player Interval for Spider'
);

// Update button onClick
code = code.replace(
  'onClick={() => setIsSpiderRunning(!isSpiderRunning)}',
  `onClick={() => {
                          if (isSpiderRunning) {
                            setIsSpiderRunning(false);
                            setSpiderCountdown(null);
                          } else {
                            setSpiderCountdown(3);
                          }
                        }}`
);

// Add countdown overlay to VirtualFretboard
code = code.replace(
  'startFret={1}',
  `startFret={1}\n                overlayContent={\n                  spiderCountdown !== null ? (\n                    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm rounded-2xl">\n                      <span className="text-8xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] animate-pulse">\n                        {spiderCountdown > 0 ? spiderCountdown : "GO!"}\n                      </span>\n                    </div>\n                  ) : undefined\n                }`
);

// Also reset countdown when selecting a different spider
code = code.replace(
  'setIsSpiderRunning(false);',
  'setIsSpiderRunning(false);\n                      setSpiderCountdown(null);'
);

fs.writeFileSync('src/components/PracticeSessions.tsx', code);
console.log("Patched PracticeSessions");
