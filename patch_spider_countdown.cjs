const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeSessions.tsx', 'utf8');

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
  '// Spider exercise automated step loop',
  useEffectStr + '\n  // Spider exercise automated step loop'
);

fs.writeFileSync('src/components/PracticeSessions.tsx', code);
console.log("Patched PracticeSessions");
