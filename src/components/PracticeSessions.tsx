import React, { useState, useEffect } from 'react';
import { SPIDER_EXERCISES } from '../data/spiderExercises';
import { SpiderExercise } from '../types';
import { VirtualFretboard } from './VirtualFretboard';
import { playGuitarNote, playMetronomeClick, initAudio } from '../utils/audioSynth';
import { Play, Pause, CheckCircle2, RotateCcw, ShieldCheck, Flame, Clock, Award, Sparkles, Volume2, ArrowLeftRight } from 'lucide-react';

interface PracticeSessionsProps {
  onLogPracticeMinutes?: (minutes: number, xp: number) => void;
  onNavigateToTab?: (tab: 'modules' | 'chords' | 'switch' | 'progress') => void;
  activeTab?: 'warmup' | 'module1' | 'module2' | 'module3';
  onTabChange?: (tab: 'warmup' | 'module1' | 'module2' | 'module3') => void;
}

export const PracticeSessions: React.FC<PracticeSessionsProps> = ({
  onLogPracticeMinutes,
  onNavigateToTab,
  activeTab: externalActiveTab,
  onTabChange: externalOnTabChange,
}) => {
  const [localActiveTab, setLocalActiveTab] = useState<'warmup' | 'module1' | 'module2' | 'module3'>('warmup');

  const activeTab = externalActiveTab !== undefined ? externalActiveTab : localActiveTab;
  const setActiveTab = (tab: 'warmup' | 'module1' | 'module2' | 'module3') => {
    setLocalActiveTab(tab);
    if (externalOnTabChange) {
      externalOnTabChange(tab);
    }
  };
  const [selectedSpider, setSelectedSpider] = useState<SpiderExercise>(SPIDER_EXERCISES[0]);
  
  // Spider Exercise Player State
  const [spiderBpm, setSpiderBpm] = useState<number>(selectedSpider.defaultBpm);
  const [isSpiderRunning, setIsSpiderRunning] = useState<boolean>(false);
  const [spiderCountdown, setSpiderCountdown] = useState<number | null>(null);
  const [spiderStepIdx, setSpiderStepIdx] = useState<number>(0);
  
  // Timer State for Modules
  const [moduleTimerSec, setModuleTimerSec] = useState<number>(300); // 5 minutes default
  const [isModuleTimerActive, setIsModuleTimerActive] = useState<boolean>(false);
  const [completedModules, setCompletedModules] = useState<string[]>([]);

  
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

  // Spider exercise automated step loop
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    if (isSpiderRunning) {
      const intervalMs = (60 / spiderBpm) * 1000;

      timer = setInterval(() => {
        setSpiderStepIdx((prev) => {
          const nextIdx = (prev + 1) % selectedSpider.sequence.length;
          const currentStep = selectedSpider.sequence[nextIdx];
          
          playGuitarNote(currentStep.stringNum, currentStep.fret, 1.0);
          playMetronomeClick(nextIdx === 0);

          return nextIdx;
        });
      }, intervalMs);
    } else {
      setSpiderStepIdx(0);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isSpiderRunning, spiderBpm, selectedSpider]);

  // Timer countdown for modules
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    if (isModuleTimerActive && moduleTimerSec > 0) {
      timer = setInterval(() => {
        setModuleTimerSec((prev) => prev - 1);
      }, 1000);
    } else if (moduleTimerSec === 0) {
      setIsModuleTimerActive(false);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isModuleTimerActive, moduleTimerSec]);

  const handleCompleteModule = (modKey: string) => {
    if (!completedModules.includes(modKey)) {
      setCompletedModules([...completedModules, modKey]);
      if (onLogPracticeMinutes) {
        onLogPracticeMinutes(15, 100);
      }
    }
  };

  const currentSpiderStep = selectedSpider.sequence[spiderStepIdx];

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Module Selector Navigation Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white leading-snug">
              <Flame className="w-6 h-6 text-mid-accent inline-block mr-2 -translate-y-0.5" />
              Modular Practice Schedule
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Select a module based on your time. Always start with finger-specific Spider Warmups!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700 text-xs text-slate-300">
            <Award className="w-4 h-4 text-mid-accent" />
            <span>Modules Completed Today: </span>
            <strong className="text-mid-accent font-mono font-bold">{completedModules.length} / 4</strong>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          <button
            onClick={() => setActiveTab('warmup')}
            className={`p-3.5 rounded-xl border text-xs transition-all flex flex-col items-center gap-1 ${
              activeTab === 'warmup'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <span className="text-sm font-bold text-center">Spider Technique</span>
            <span className="text-[11px] opacity-80 text-center">Finger Isolation Warmup</span>
          </button>

          <button
            onClick={() => setActiveTab('module1')}
            className={`p-3.5 rounded-xl border text-xs transition-all flex flex-col items-center gap-1 ${
              activeTab === 'module1'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <span className="text-sm font-bold text-center">Module 1: Muscle Memory</span>
            <span className="text-[11px] opacity-80 text-center">Finger Pushups & Hover (15m)</span>
          </button>

          <button
            onClick={() => setActiveTab('module2')}
            className={`p-3.5 rounded-xl border text-xs transition-all flex flex-col items-center gap-1 ${
              activeTab === 'module2'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <span className="text-sm font-bold text-center">Module 2: Rhythm & Speed</span>
            <span className="text-[11px] opacity-80 text-center">Metronome Pivot (15m)</span>
          </button>

          <button
            onClick={() => setActiveTab('module3')}
            className={`p-3.5 rounded-xl border text-xs transition-all flex flex-col items-center gap-1 ${
              activeTab === 'module3'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <span className="text-sm font-bold text-center">Module 3: Song Application</span>
            <span className="text-[11px] opacity-80 text-center">Strumming Practice (15m)</span>
          </button>
        </div>
      </div>

      {/* --- TAB 1: SPIDER TECHNIQUE WARMUP STATION --- */}
      {activeTab === 'warmup' && (
        <div className="space-y-6 w-full max-w-full overflow-hidden">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-5 w-full overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full min-w-0">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg md:text-xl font-bold text-white leading-snug break-words">
                  Spider Technique - 4 Finger Focus Sections
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-mono break-words whitespace-normal min-w-0">
                  {selectedSpider.patternName} • {selectedSpider.difficulty}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 leading-relaxed">
              {selectedSpider.description}
            </p>

            {/* Section Selection Bar + Tempo & Start Drill Controls */}
            <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 bg-slate-800/50 p-3 rounded-2xl border border-slate-800 w-full overflow-hidden">
              {/* Spider Exercise Selector Chips (4 Sections) */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 w-full sm:w-auto">
                {SPIDER_EXERCISES.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => {
                      setSelectedSpider(ex);
                      setSpiderBpm(ex.defaultBpm);
                      setIsSpiderRunning(false);
                      setSpiderCountdown(null);
                      setSpiderStepIdx(0);
                    }}
                    className={`px-2 py-2 sm:px-3.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
                      selectedSpider.id === ex.id
                        ? 'btn-theme-primary shadow-md'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
                    }`}
                  >
                    {ex.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Virtual Fretboard Workstation Single Container */}
            <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-3 sm:p-5 space-y-4 shadow-inner w-full overflow-hidden">
              {/* Virtual Fretboard */}
              <VirtualFretboard
                positionsOverride={
                  currentSpiderStep.activePositions || [
                    {
                      stringNumber: currentSpiderStep.stringNum,
                      fret: currentSpiderStep.fret,
                      finger: currentSpiderStep.finger,
                      note: currentSpiderStep.note,
                      status: 'played',
                    },
                  ]
                }
                highlightedFinger={
                  currentSpiderStep?.stepLabel?.includes('1234')
                    ? [1, 2, 3, 4]
                    : currentSpiderStep?.stepLabel?.includes('134')
                    ? [1, 3, 4]
                    : currentSpiderStep?.stepLabel?.includes('234')
                    ? [2, 3, 4]
                    : currentSpiderStep?.stepLabel?.includes('124')
                    ? [1, 2, 4]
                    : currentSpiderStep?.stepLabel?.includes('123')
                    ? [1, 2, 3]
                    : [currentSpiderStep?.finger || 1]
                }
                startFret={1}
                overlayContent={
                  spiderCountdown !== null ? (
                    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm rounded-2xl">
                      <span className="text-8xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] animate-pulse">
                        {spiderCountdown > 0 ? spiderCountdown : "GO!"}
                      </span>
                    </div>
                  ) : undefined
                }
                numFrets={7}
                topContent={
                  <div className="space-y-4 mb-4 w-full min-w-0">
                    {/* Tempo Speed & Start Drill Metronome Controls */}
                    <div className="flex flex-col items-stretch justify-center gap-3 sm:gap-4 bg-slate-900/90 px-3 py-3 rounded-xl border border-slate-700/80 w-full min-w-0">
                      <div className="flex flex-col items-center gap-2 text-xs w-full min-w-0">
                        <div className="flex items-center justify-between w-full px-1">
                          <span className="text-slate-400 font-medium">Tempo</span>
                          <span className="font-bold text-[#ffd89b] font-mono text-xs">{spiderBpm} BPM</span>
                        </div>
                        <input
                          type="range"
                          min="40"
                          max="120"
                          value={spiderBpm}
                          onChange={(e) => setSpiderBpm(parseInt(e.target.value))}
                          className="w-full accent-[#ffd89b] bg-slate-700 h-1.5 rounded-lg cursor-pointer"
                        />
                      </div>

                      <button
                        onClick={() => {
                          if (isSpiderRunning) {
                            setIsSpiderRunning(false);
                            setSpiderCountdown(null);
                          } else {
                            initAudio();
                            setSpiderCountdown(3);
                          }
                        }}
                        className={`px-3 py-2 w-full rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                          isSpiderRunning
                            ? 'bg-rose-500 hover:bg-rose-600 text-white'
                            : 'btn-theme-primary shadow-sm'
                        }`}
                      >
                        {isSpiderRunning ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" /> Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" /> Start Drill
                          </>
                        )}
                      </button>
                    </div>

                    {/* Active Step Indicator Banner */}
                    {currentSpiderStep?.stepLabel && (
                      <div className="bg-slate-900/90 border border-[#ffd89b]/30 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-white shadow-md w-full min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 w-full min-w-0">
                          <span className="text-[#ffd89b] font-bold shrink-0">
                            Step {spiderStepIdx + 1} / {selectedSpider.sequence.length}:
                          </span>
                          <span className="font-semibold text-slate-200 break-words whitespace-normal flex-1 min-w-0">{currentSpiderStep.stepLabel}</span>
                        </div>
                      </div>
                    )}
                  </div>
                }
              />
              {/* Technique Tips Banner */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-start gap-2 text-xs text-slate-300 w-full min-w-0">
                <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5 min-w-0 flex-1">
                  <span className="font-bold text-slate-200 shrink-0">Technique Tips: </span>
                  <span className="text-slate-300 break-words whitespace-normal">{selectedSpider.tips.join(' • ')}</span>
                </div>
              </div>

              {/* Mark Warmup Complete Button */}
              <div className="pt-2">
                <button
                  onClick={() => handleCompleteModule('warmup')}
                  className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                    completedModules.includes('warmup')
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  {completedModules.includes('warmup') ? 'Warmup Completed! (+100 XP)' : 'Mark Warmup Complete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODULE 1: MUSCLE MEMORY SESSION --- */}
      {activeTab === 'module1' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
                <span className="inline-block mr-2">💪</span>
                Module 1: The Muscle Memory Session (15 Minutes)
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Train your left-hand fingers to lock into open chord shapes instantly without hesitation.
              </p>
            </div>

            <div className="flex items-center justify-between w-full md:w-auto gap-3 bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
              <Clock className="w-4 h-4 text-[#ffd89b]" />
              <span className="font-mono font-bold text-[#ffd89b] text-sm">{formatTimer(moduleTimerSec)}</span>
              <button
                onClick={() => setIsModuleTimerActive(!isModuleTimerActive)}
                className="text-xs px-2.5 py-1 rounded-md btn-theme-primary font-bold shadow-sm"
              >
                {isModuleTimerActive ? 'Pause' : 'Start Timer'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Exercise 1 */}
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-sky-400 uppercase">5 Mins</span>
                <h4 className="text-base font-bold text-white mt-1 mb-2">1. The "Finger Pushup"</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Form a chord (e.g. C Major) perfectly. Squeeze the strings firmly for 2 seconds, then release pressure without lifting your fingers off the strings. Repeat 10 times per chord.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-700 text-[11px] text-slate-400">
                💡 Builds fingertip memory calluses.
              </div>
            </div>

            {/* Exercise 2 */}
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-sky-400 uppercase">5 Mins</span>
                <h4 className="text-base font-bold text-white mt-1 mb-2">2. The "Hover & Drop"</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Form a chord, strum once. Lift your fingers 1 inch off the strings, keeping the chord shape frozen in mid-air. Drop all fingers back down simultaneously and strum again!
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-700 text-[11px] text-slate-400">
                💡 Teaches fingers to land together instead of one-by-one.
              </div>
            </div>

            {/* Exercise 3 */}
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-sky-400 uppercase">5 Mins</span>
                <h4 className="text-base font-bold text-white mt-1 mb-2">3. The "Moonwalk" Slow-Mo</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Pick two chords (e.g. G and D). Move between them in extreme slow motion. Force all fingers to land on the new frets at the exact same instant!
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-700 space-y-2.5">
                <div className="text-[11px] text-slate-400">
                  💡 Use the Animated Chord Switcher tool for interactive visual guidance!
                </div>
                {onNavigateToTab && (
                  <button
                    onClick={() => onNavigateToTab('switch')}
                    className="w-full py-2 px-3 rounded-xl bg-[#19547b]/40 hover:bg-[#19547b]/70 text-[#ffd89b] border border-[#ffd89b]/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#ffd89b]" />
                    Go to Chord Switcher Tab
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => handleCompleteModule('module1')}
            className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              completedModules.includes('module1')
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {completedModules.includes('module1') ? 'Module 1 Completed! (+100 XP)' : 'Log Module 1 Complete'}
          </button>
        </div>
      )}

      {/* --- MODULE 2: RHYTHM & SPEED SESSION --- */}
      {activeTab === 'module2' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
                <span className="inline-block mr-2">⏱️</span>
                Module 2: Rhythm & Speed Session (15 Minutes)
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Force your hands to keep up with steady tempo and master efficient anchor movement.
              </p>
            </div>

            <div className="flex items-center justify-between w-full md:w-auto gap-3 bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
              <Clock className="w-4 h-4 text-[#ffd89b]" />
              <span className="font-mono font-bold text-[#ffd89b] text-sm">{formatTimer(moduleTimerSec)}</span>
              <button
                onClick={() => setIsModuleTimerActive(!isModuleTimerActive)}
                className="text-xs px-2.5 py-1 rounded-md btn-theme-primary font-bold shadow-sm"
              >
                {isModuleTimerActive ? 'Pause' : 'Start Timer'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700">
              <span className="text-xs font-bold text-sky-400 uppercase">5 Mins</span>
              <h4 className="text-lg font-bold text-white mt-1 mb-2">Anchor Finger Practice</h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                Find common fingers between two chords. For example, when switching from Am to C, your Index & Middle fingers stay planted! Only your Ring finger moves.
              </p>
              <div className="p-3 rounded-lg bg-slate-900 text-xs text-emerald-300 border border-emerald-500/30">
                ✓ Eliminates wasted hand movement and doubles your switching speed!
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700">
              <span className="text-xs font-bold text-sky-400 uppercase">10 Mins</span>
              <h4 className="text-lg font-bold text-white mt-1 mb-2">The Metronome Pivot</h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                Set metronome to 60 BPM:
                <br />• Beat 1: Strum Chord A.
                <br />• Beats 2, 3, 4: Shift fingers to Chord B.
                <br />• Beat 1: Strum Chord B!
              </p>
              <div className="p-3 rounded-lg bg-slate-900 text-xs text-sky-300 border border-sky-500/30 font-mono">
                ⚡ Rule: Always strum Beat 1 even if fingers aren't 100% ready yet. Keeps the rhythm alive!
              </div>
            </div>
          </div>

          <button
            onClick={() => handleCompleteModule('module2')}
            className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              completedModules.includes('module2')
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {completedModules.includes('module2') ? 'Module 2 Completed! (+100 XP)' : 'Log Module 2 Complete'}
          </button>
        </div>
      )}

      {/* --- MODULE 3: SONG APPLICATION SESSION --- */}
      {activeTab === 'module3' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
                <span className="inline-block mr-2">🎵</span>
                Module 3: Song Application Session (15 Minutes)
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Put it all together! Play along with real songs using simple 4-chord progressions.
              </p>
            </div>

            <div className="flex items-center justify-between w-full md:w-auto gap-3 bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
              <Clock className="w-4 h-4 text-[#ffd89b]" />
              <span className="font-mono font-bold text-[#ffd89b] text-sm">{formatTimer(moduleTimerSec)}</span>
              <button
                onClick={() => setIsModuleTimerActive(!isModuleTimerActive)}
                className="text-xs px-2.5 py-1 rounded-md btn-theme-primary font-bold shadow-sm"
              >
                {isModuleTimerActive ? 'Pause' : 'Start Timer'}
              </button>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700 space-y-4">
            <h4 className="text-lg font-bold text-white">Classic Strumming Guide:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-700">
                <span className="font-bold text-sky-400 block mb-1">Downstrum (Back of fingernail):</span>
                Pinch thumb and index together like an invisible pick. Strum down with the back of index fingernail.
              </div>
              <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-700">
                <span className="font-bold text-sky-400 block mb-1">Upstrum (Index/Thumb pad):</span>
                Brush upward softly with index pad or thumb nail.
              </div>
            </div>

            <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-200">
              💡 <strong>Strumming Pattern:</strong> D - D U - U D U (Down, Down-Up, Up-Down-Up)
            </div>
          </div>

          <button
            onClick={() => handleCompleteModule('module3')}
            className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              completedModules.includes('module3')
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {completedModules.includes('module3') ? 'Module 3 Completed! (+100 XP)' : 'Log Module 3 Complete'}
          </button>
        </div>
      )}
    </div>
  );
};
