import React, { useState, useEffect } from 'react';
import { UserProgress, GuitarChord } from './types';
import { ChordChartPanel } from './components/ChordChartPanel';
import { VirtualFretboard } from './components/VirtualFretboard';
import { AnimatedChordSwitch } from './components/AnimatedChordSwitch';
import { PracticeSessions } from './components/PracticeSessions';
import { ProgressTracker } from './components/ProgressTracker';
import { AITutorChat } from './components/AITutorChat';
import { GUITAR_CHORDS } from './data/chordsData';
import { Guitar, Flame, Award, BookOpen, ArrowLeftRight, TrendingUp, Sparkles, HelpCircle, Check, Timer, Monitor, Play } from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';

const TABS = [
  { id: 'modules', label: 'Modules', icon: Flame },
  { id: 'chords', label: 'Chord Charts', icon: BookOpen },
  { id: 'switch', label: 'Chord Switcher', icon: ArrowLeftRight },
  { id: 'progress', label: 'Progress Bar', icon: TrendingUp },
];

const vinylVariants = {
  active: (custom: any) => {
    const isMobile = custom.windowWidth ? custom.windowWidth < 768 : (typeof window !== 'undefined' && window.innerWidth < 768);
    const xOffset = isMobile ? (custom.index - 1.5) * 28 : (custom.index - 1.5) * 45;
    const yOffset = isMobile ? -15 : -40;
    return {
      y: yOffset,
      x: `${xOffset}%`,
      scale: isMobile ? 0.55 : 0.85,
      zIndex: 10,
      transition: { type: "spring", stiffness: 300, damping: 30 }
    };
  },
  inactive: (custom: any) => {
    const isMobile = custom.windowWidth ? custom.windowWidth < 768 : (typeof window !== 'undefined' && window.innerWidth < 768);
    const xOffset = isMobile ? (custom.index - 1.5) * 28 : (custom.index - 1.5) * 45;
    const yOffset = isMobile ? 0 : 0;
    return {
      y: custom.isHovered && !isMobile ? (yOffset - 20) : yOffset,
      x: `${xOffset}%`,
      scale: isMobile ? 0.55 : 0.85,
      zIndex: custom.index,
      transition: { type: "spring", stiffness: 300, damping: 30 }
    };
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'modules' | 'chords' | 'switch' | 'progress'>('modules');
  const [activeModuleTab, setActiveModuleTab] = useState<'warmup' | 'module1' | 'module2' | 'module3'>('warmup');
  const [showWelcome, setShowWelcome] = useState(true);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const tabsWithDynamicLabel = TABS.map(tab => {
    if (tab.id === 'progress' && windowWidth < 768) {
      return { ...tab, label: 'Progress' };
    }
    return tab;
  });

  // Selected chord pair for animated switching
  const [switchChordA, setSwitchChordA] = useState<GuitarChord>(GUITAR_CHORDS[1]); // G
  const [switchChordB, setSwitchChordB] = useState<GuitarChord>(GUITAR_CHORDS[3]); // D

  // User Progress state
  const [userProgress, setUserProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('guitarTutorProgress');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.lastPracticeDate) {
          const todayDate = new Date().toISOString().split('T')[0];
          if (parsed.lastPracticeDate !== todayDate) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayDate = yesterday.toISOString().split('T')[0];
            if (parsed.lastPracticeDate !== yesterdayDate) {
              parsed.streakDays = 0;
            }
          }
        }
        return parsed;
      } catch (e) {
        console.error('Error parsing saved progress', e);
      }
    }
    return {
      skillLevel: 'Absolute Beginner',
      totalMinutesPracticed: 0,
      streakDays: 0,
      lastPracticeDate: '',
      masteredChords: [],
      transitionSpeeds: {},
      readinessScore: 0,
      spiderMastery: {},
    };
  });

  useEffect(() => {
    localStorage.setItem('guitarTutorProgress', JSON.stringify(userProgress));
  }, [userProgress]);

  const [tutorDefaultPrompt, setTutorDefaultPrompt] = useState<string>('');

  const calculateReadiness = (masteredCount: number, minutes: number, transitionSpeeds: Record<string, number[]>) => {
    // 33% from learning chords (14 chords in data)
    const chordsScore = Math.min(33, (masteredCount / 14) * 33);
    
    // 33% from logging practice time (approx 6 weeks * 7 days * 20 mins = 840 mins)
    const timeScore = Math.min(33, (minutes / 840) * 33);

    // 34% from mastering transition speeds (approx 15 targets: 5 main pairs * 3 speeds)
    const masteredSpeedsCount = Object.values(transitionSpeeds).reduce(
      (sum, speeds) => sum + speeds.filter((bpm) => [40, 65, 90].includes(bpm)).length,
      0
    );
    const speedScore = Math.min(34, (masteredSpeedsCount / 15) * 34);

    return Math.min(100, Math.round(chordsScore + timeScore + speedScore));
  };

  const handleToggleChordMastery = (chordId: string) => {
    setUserProgress((prev) => {
      const isMastered = prev.masteredChords.includes(chordId);
      const newMastered = isMastered
        ? prev.masteredChords.filter((id) => id !== chordId)
        : [...prev.masteredChords, chordId];

      return {
        ...prev,
        masteredChords: newMastered,
        readinessScore: calculateReadiness(newMastered.length, prev.totalMinutesPracticed, prev.transitionSpeeds),
      };
    });
  };

  const handleLogPractice = (minutes: number, xp: number) => {
    setUserProgress((prev) => {
      const todayDate = new Date().toISOString().split('T')[0];
      let newStreak = prev.streakDays;
      
      if (prev.lastPracticeDate !== todayDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayDate = yesterday.toISOString().split('T')[0];
        
        if (prev.lastPracticeDate === yesterdayDate) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
      }

      const newTotalMinutes = prev.totalMinutesPracticed + minutes;

      return {
        ...prev,
        totalMinutesPracticed: newTotalMinutes,
        streakDays: newStreak,
        lastPracticeDate: todayDate,
        readinessScore: calculateReadiness(prev.masteredChords.length, newTotalMinutes, prev.transitionSpeeds),
      };
    });
  };

  const handleSelectChordForSwitching = (chordA: GuitarChord) => {
    setSwitchChordA(chordA);
    setActiveTab('switch');
  };

  const handleToggleTransitionSpeedMastery = (chordAId: string, chordBId: string, bpm: number) => {
    setUserProgress((prev) => {
      const pairKey = `${chordAId}-${chordBId}`;
      const pairKeyReverse = `${chordBId}-${chordAId}`;
      
      // Store in normalized order or whichever exists
      const keyToUse = prev.transitionSpeeds[pairKeyReverse] ? pairKeyReverse : pairKey;
      
      const existingSpeeds = prev.transitionSpeeds[keyToUse] || [];
      const isMastered = existingSpeeds.includes(bpm);
      
      const newSpeeds = isMastered
        ? existingSpeeds.filter((s) => s !== bpm)
        : [...existingSpeeds, bpm];

      const newTransitionSpeeds = {
        ...prev.transitionSpeeds,
        [keyToUse]: newSpeeds,
      };

      return {
        ...prev,
        transitionSpeeds: newTransitionSpeeds,
        readinessScore: calculateReadiness(prev.masteredChords.length, prev.totalMinutesPracticed, newTransitionSpeeds),
      };
    });
  };

  const handleAskTutorAboutSong = (songTitle: string) => {
    setTutorDefaultPrompt(`How can I play "${songTitle}" on guitar? What are the chord transitions and capo placement?`);
  };

  return (
    <LayoutGroup>
    <div className="starry-container text-slate-100 font-sans selection:bg-[#ffd89b] selection:text-slate-950 min-h-screen overflow-x-hidden flex flex-col relative">
      <AnimatePresence mode="wait">
        {showWelcome ? (
          <motion.div
            key="welcome"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 starry-container"
          >
            <div id="stars" />
            <div id="stars2" />
            <div id="stars3" />
            
            <div className="flex flex-col items-center justify-center gap-6 mb-12 z-10 relative cursor-default">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-[#19547b] to-[#ffd89b] text-slate-950 flex items-center justify-center font-black shadow-2xl shadow-[#19547b]/40">
                <Guitar className="w-16 h-16 text-slate-950" />
              </div>
              <div className="flex flex-col items-center text-center">
                <h1 className="text-5xl md:text-6xl font-black tracking-tight text-white leading-none mb-3">
                  GUI<span className="text-transparent bg-clip-text inline-block py-1 -my-1" style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 50%, #ffd89b 50%)' }}>T</span><span className="text-[#ffd89b]">ARA</span>
                </h1>
                <div>
                  <span className="inline-block text-xs font-bold px-3 py-1 rounded-full border border-[#ffd89b] text-[#ffd89b] bg-[#ffd89b]/10 uppercase tracking-widest shadow-sm">
                    Your Customised Guitar Tutor
                  </span>
                </div>
              </div>
            </div>
            
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              onClick={() => {
                setActiveTab('modules');
                setShowWelcome(false);
              }}
              className="px-10 py-4 rounded-full btn-theme-primary text-lg font-bold shadow-xl shadow-[#19547b]/30 flex items-center gap-3 hover:scale-105 active:scale-95 transition-all z-10"
            >
              <Play className="w-6 h-6 fill-current" />
              Start Playing
            </motion.button>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="absolute bottom-8 right-8 text-right text-slate-400 text-xs max-w-xs z-10 hidden md:block"
            >
              <div className="flex items-center justify-end gap-2 mb-1 text-slate-300">
                <span className="font-semibold uppercase tracking-wider text-[10px]">Desktop Recommended</span>
                <Monitor className="w-4 h-4" />
              </div>
              <p className="opacity-80">This interactive experience is optimized for desktop devices to provide the best fretboard visualization.</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center text-center text-slate-400 text-xs w-full px-4 z-10 md:hidden"
            >
              <div className="flex items-center justify-center gap-1.5 mb-1.5 text-slate-300">
                <Monitor className="w-4 h-4" />
                <span className="font-semibold uppercase tracking-wider text-[10px]">Desktop Recommended</span>
              </div>
              <p className="opacity-80">Best viewed on desktop.</p>
            </motion.div>
          </motion.div>
        ) : (
        <div key="main-wrapper" className="flex flex-col flex-1 w-full relative z-10">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.0 }} className="absolute inset-0 pointer-events-none z-0">
            {/* Animated Starry Space Background Layers */}
            <div id="stars" />
            <div id="stars2" />
            <div id="stars3" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }} style={{ willChange: "transform, opacity" }} className="flex flex-col flex-1 w-full relative z-10">
          {/* Top Header Navigation */}
      <header className="sticky top-0 z-40 bg-slate-950/70 backdrop-blur-md border-b border-white/10 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('modules')}>
            <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-[#19547b] to-[#ffd89b] text-slate-950 flex items-center justify-center font-black shadow-lg shadow-[#19547b]/30">
              <Guitar className="w-7 h-7 text-slate-950" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white leading-none">
                GUI<span className="text-transparent bg-clip-text inline-block py-1 -my-1" style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 50%, #ffd89b 50%)' }}>T</span><span className="text-[#ffd89b]">ARA</span>
              </h1>
              <div className="mt-1">
                <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-[#ffd89b] text-[#ffd89b] bg-[#ffd89b]/10 uppercase tracking-widest shadow-sm">
                  Your Customised Guitar Tutor
                </span>
              </div>
            </div>
          </div>

          {/* Quick Header Stats */}
          <div className="hidden md:flex items-center gap-6">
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
        </div>
      </header>

      {/* Vinyl Stack Background Layer */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
        style={{ willChange: "transform, opacity" }}
        className="absolute inset-x-0 top-32 flex justify-center pointer-events-none z-0 opacity-80 mt-10 md:mt-0"
      >
        <div className="relative w-full max-w-[320px] h-[320px] md:max-w-[800px] md:h-[800px]">
          {tabsWithDynamicLabel.map((tab, index) => {
            const isActive = activeTab === tab.id;
            const isHovered = hoveredTab === tab.id;

            return (
              <motion.div
                key={tab.id}
                custom={{ index, isHovered, windowWidth }}
                variants={vinylVariants}
                initial={false}
                animate={isActive ? "active" : "inactive"}
                className="absolute top-0 w-full h-full flex flex-col items-center pointer-events-none"
                style={{
                  transformOrigin: 'top center',
                }}
              >
                {/* Rotating Vinyl Background */}
                <motion.div 
                  className={`absolute inset-0 rounded-full border-[6px] md:border-[16px] border-[#0a0a0a] shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden transition-colors ${!isActive ? 'pointer-events-auto cursor-pointer' : ''}`}
                  onClick={() => {
                    if (!isActive) setActiveTab(tab.id as any);
                  }}
                  onMouseEnter={() => setHoveredTab(tab.id)}
                  onMouseLeave={() => setHoveredTab(null)}
                  animate={{ rotate: isActive ? 360 : 0 }}
                  transition={isActive ? { repeat: Infinity, duration: 10, ease: "linear" } : { type: "spring", stiffness: 300, damping: 30 }}
                  style={{
                    background: `
                      repeating-radial-gradient(
                        circle at center,
                        rgba(255, 255, 255, 0.03) 0,
                        rgba(255, 255, 255, 0.03) 1px,
                        transparent 1px,
                        transparent 6px
                      ),
                      conic-gradient(
                        from 0deg, 
                        rgba(255,255,255,0.05) 0deg, 
                        transparent 45deg, 
                        rgba(255,255,255,0.02) 90deg, 
                        transparent 135deg, 
                        rgba(255,255,255,0.05) 180deg, 
                        transparent 225deg, 
                        rgba(255,255,255,0.02) 270deg, 
                        transparent 315deg, 
                        rgba(255,255,255,0.05) 360deg
                      ),
                      radial-gradient(circle at center, #1e293b 0%, #0f172a 40%, #020617 100%)
                    `
                  }}
                >
                  {/* Center Record Label */}
                  <div 
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120px] h-[120px] md:w-[300px] md:h-[300px] rounded-full border-[4px] md:border-[10px] border-[#0a0a0a] flex items-center justify-center opacity-40 pointer-events-none"
                    style={{ background: 'linear-gradient(135deg, #19547b, #ffd89b)' }}
                  >
                    <div className="w-4 h-4 md:w-8 md:h-8 rounded-full bg-[#0a0a0a] shadow-inner" />
                    <div className="absolute inset-0 rounded-full border border-white/20 m-2 md:m-4" />
                    <div className="absolute inset-0 rounded-full border border-white/10 m-5 md:m-12" />
                  </div>
                </motion.div>

                {/* Tab Header / Label protruding from the top */}
                <div className="w-full text-center pt-6 pb-2 shrink-0 relative z-20 pointer-events-none flex justify-center">
                  <div 
                    className="relative pointer-events-auto group"
                    onMouseEnter={() => setHoveredTab(tab.id)}
                    onMouseLeave={() => setHoveredTab(null)}
                    onClick={() => {
                      if (!isActive) setActiveTab(tab.id as any);
                    }}
                  >
                    {/* Invisible expanded click area to prevent losing focus */}
                    {!isActive && (
                      <div className="absolute -inset-x-6 -inset-y-6 cursor-pointer" />
                    )}
                    
                    <div 
                      className={`relative inline-flex items-center gap-2 px-4 md:px-6 py-2 rounded-full border-2 shadow-[0_10px_20px_rgba(0,0,0,0.5)] ${isActive ? 'bg-[#ffd89b] text-slate-950 border-[#ffd89b] cursor-default' : 'bg-slate-800 text-slate-300 border-slate-700 group-hover:text-white cursor-pointer'} transition-colors duration-300`}
                    >
                      <tab.icon className="w-4 h-4 md:w-5 md:h-5" />
                      <span className={`font-bold text-xs md:text-sm uppercase tracking-wider whitespace-nowrap ${!isActive ? 'hidden md:inline-block' : ''}`}>{tab.label}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Main Content View Container */}
      <motion.main 
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
        className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-64 md:pt-40 lg:pt-32 pb-28 min-h-screen pointer-events-none"
      >
        <div className="pointer-events-auto w-full min-w-0 max-w-full">
          {activeTab === 'modules' && (
            <PracticeSessions
              onLogPracticeMinutes={handleLogPractice}
              onNavigateToTab={(tabId) => setActiveTab(tabId as any)}
              activeTab={activeModuleTab}
              onTabChange={setActiveModuleTab}
            />
          )}
          {activeTab === 'chords' && (
            <ChordChartPanel 
              onSelectChordForSwitch={handleSelectChordForSwitching} 
              masteredChords={userProgress.masteredChords}
              onToggleChordMastery={handleToggleChordMastery}
            />
          )}
          {activeTab === 'switch' && (
            <AnimatedChordSwitch 
              initialChordA={switchChordA} 
              initialChordB={switchChordB}
              transitionSpeeds={userProgress.transitionSpeeds}
              onToggleTransitionSpeedMastery={handleToggleTransitionSpeedMastery}
            />
          )}
          {activeTab === 'progress' && (
            <ProgressTracker progress={userProgress} onSelectSongToLearn={handleAskTutorAboutSong} />
          )}
        </div>
      </motion.main>
        </motion.div>
        
        {/* AI Guitar Tutor Floating Chatbot */}
        <AITutorChat userProgress={userProgress} defaultPrompt={tutorDefaultPrompt} />
        </div>
        )}
      </AnimatePresence>
    </div>
    </LayoutGroup>
  );
}
