const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
const lines = code.split('\n');
const replacement = `          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Flame className="w-4 h-4 text-[#ffd89b] fill-[#ffd89b]/20 -translate-y-[2px]" />
              <div className="flex items-baseline gap-1">
                <span className="text-slate-400 uppercase text-[10px] tracking-wider">Streak:</span>
                <strong className="text-[#ffd89b] font-mono font-bold">{userProgress.streakDays} {userProgress.streakDays === 1 ? 'Day' : 'Days'}</strong>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Check className="w-4 h-4 text-emerald-400 -translate-y-[1px]" />
              <div className="flex items-baseline gap-1">
                <span className="text-slate-400 uppercase text-[10px] tracking-wider">Readiness:</span>
                <strong className="text-emerald-400 font-mono font-bold">{userProgress.readinessScore}%</strong>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Timer className="w-4 h-4 text-[#ffd89b] -translate-y-[2px]" />
              <div className="flex items-baseline gap-1">
                <span className="text-slate-400 uppercase text-[10px] tracking-wider">Logged:</span>
                <strong className="text-[#ffd89b] font-mono font-bold">{userProgress.totalMinutesPracticed} m</strong>
              </div>
            </div>
          </div>
        </div>
        
        {/* Mobile Quick Header Stats */}
        <div className="md:hidden flex items-center justify-between px-4 py-2 bg-slate-900/80 border-t border-slate-800">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-300">
            <Flame className="w-3 h-3 text-[#ffd89b] fill-[#ffd89b]/20 -translate-y-[1px]" />
            <div className="flex items-baseline gap-1">
              <span className="text-slate-400 uppercase tracking-wider">Streak:</span>
              <strong className="text-[#ffd89b] font-mono font-bold">{userProgress.streakDays} {userProgress.streakDays === 1 ? 'Day' : 'Days'}</strong>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-300">
            <Check className="w-3 h-3 text-emerald-400 -translate-y-[0.5px]" />
            <div className="flex items-baseline gap-1">
              <span className="text-slate-400 uppercase tracking-wider">Ready:</span>
              <strong className="text-emerald-400 font-mono font-bold">{userProgress.readinessScore}%</strong>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-300">
            <Timer className="w-3 h-3 text-[#ffd89b] -translate-y-[1px]" />
            <div className="flex items-baseline gap-1">
              <span className="text-slate-400 uppercase tracking-wider">Logged:</span>
              <strong className="text-[#ffd89b] font-mono font-bold">{userProgress.totalMinutesPracticed} m</strong>
            </div>
          </div>
        </div>`;
lines.splice(310, 39, replacement);
fs.writeFileSync('src/App.tsx', lines.join('\n'));
