import React, { useState, useEffect, useRef } from 'react';
import { GUITAR_CHORDS } from '../data/chordsData';
import { GuitarChord, FingerPosition } from '../types';
import { VirtualFretboard } from './VirtualFretboard';
import { playChordStrum, playMetronomeClick, initAudio } from '../utils/audioSynth';
import { Play, Pause, RefreshCw, Zap, Gauge, Sparkles, Volume2, ArrowLeftRight, CheckCircle2 } from 'lucide-react';

interface AnimatedChordSwitchProps {
  initialChordA?: GuitarChord;
  initialChordB?: GuitarChord;
  transitionSpeeds?: Record<string, number[]>; // Maps chord transition key (e.g. "G-D") to array of mastered BPMs
  onToggleTransitionSpeedMastery?: (chordAId: string, chordBId: string, bpm: number) => void;
}

export const AnimatedChordSwitch: React.FC<AnimatedChordSwitchProps> = ({
  initialChordA,
  initialChordB,
  transitionSpeeds = {},
  onToggleTransitionSpeedMastery,
}) => {
  const [chordA, setChordA] = useState<GuitarChord>(initialChordA || GUITAR_CHORDS[1]); // G
  const [chordB, setChordB] = useState<GuitarChord>(initialChordB || GUITAR_CHORDS[3]); // D
  const [bpm, setBpm] = useState<number>(60);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [switchCountdown, setSwitchCountdown] = useState<number | null>(null);
  const [activeChordIndex, setActiveChordIndex] = useState<number>(0); // 0 = Chord A, 1 = Chord B
  const [transitionStage, setTransitionStage] = useState<'planted' | 'lifting' | 'gliding' | 'landing'>('planted');
  const [beat, setBeat] = useState<number>(1);

  const currentChord = activeChordIndex === 0 ? chordA : chordB;
  const nextChord = activeChordIndex === 0 ? chordB : chordA;

  // The chord currently shown on the fretboard
  const displayChord =
    transitionStage === 'gliding' || transitionStage === 'landing'
      ? nextChord
      : currentChord;

  // Identify anchor fingers between Chord A and Chord B
  const findAnchorFingers = (cA: GuitarChord, cB: GuitarChord): number[] => {
    const anchors: number[] = [];
    cA.positions.forEach((posA) => {
      if (posA.finger && posA.status === 'played') {
        const matchB = cB.positions.find(
          (posB) =>
            posB.stringNumber === posA.stringNumber &&
            posB.fret === posA.fret &&
            posB.status === 'played'
        );
        if (matchB) {
          anchors.push(posA.finger);
        }
      }
    });
    return anchors;
  };

  const anchorFingers = findAnchorFingers(chordA, chordB);

  // Interpolate positions during transition animation
  const getCurrentDisplayPositions = (): FingerPosition[] => {
    if (transitionStage === 'planted' || transitionStage === 'lifting') {
      return currentChord.positions;
    }
    // During gliding & landing (beats 3 & 4), show the target chord's positions!
    return nextChord.positions;
  };

  const activeChordIndexRef = useRef<number>(0);
  const beatRef = useRef<number>(1);
  const chordARef = useRef<GuitarChord>(chordA);
  const chordBRef = useRef<GuitarChord>(chordB);

  useEffect(() => {
    chordARef.current = chordA;
  }, [chordA]);

  useEffect(() => {
    chordBRef.current = chordB;
  }, [chordB]);

  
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

  // Metronome and animation interval timer
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    if (isPlaying) {
      const intervalMs = (60 / bpm) * 1000;

      // Reset to Chord 1 on start
      activeChordIndexRef.current = 0;
      beatRef.current = 1;
      setActiveChordIndex(0);
      setBeat(1);
      setTransitionStage('planted');

      // Strum Chord 1 on initial start
      playMetronomeClick(true);
      playChordStrum(chordARef.current.positions, 'down');

      timer = setInterval(() => {
        const currentBeat = beatRef.current;
        const nextBeat = currentBeat === 4 ? 1 : currentBeat + 1;
        beatRef.current = nextBeat;
        setBeat(nextBeat);

        if (nextBeat === 1) {
          // Beat 1: Alternate between Chord 1 (0) and Chord 2 (1)
          const newIdx = activeChordIndexRef.current === 0 ? 1 : 0;
          activeChordIndexRef.current = newIdx;
          setActiveChordIndex(newIdx);
          setTransitionStage('planted');

          const strumChord = newIdx === 0 ? chordARef.current : chordBRef.current;
          playMetronomeClick(true);
          playChordStrum(strumChord.positions, 'down');
        } else {
          playMetronomeClick(false);
          if (nextBeat === 2) {
            setTransitionStage('lifting');
          } else if (nextBeat === 3) {
            setTransitionStage('gliding');
          } else if (nextBeat === 4) {
            setTransitionStage('landing');
          }
        }
      }, intervalMs);
    } else {
      setBeat(1);
      setActiveChordIndex(0);
      setTransitionStage('planted');
      activeChordIndexRef.current = 0;
      beatRef.current = 1;
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, bpm]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      setSwitchCountdown(null);
    } else {
      initAudio();
      setSwitchCountdown(3);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white leading-snug">
              <ArrowLeftRight className="w-6 h-6 text-mid-accent inline-block mr-2 -translate-y-0.5" />
              Chord Switching Simulator
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Visualize smooth finger glide paths, anchor fingers, and practice switching in tempo.
            </p>
          </div>

          {/* Start / Pause Strumming Loop */}
          <button
            onClick={handleTogglePlay}
            className={`px-6 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 cursor-pointer ${
              isPlaying
                ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
                : 'btn-theme-primary shadow-[#19547b]/20'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                Stop Loop
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                Start Back & Forth Loop
              </>
            )}
          </button>
        </div>

        {/* Chord Selector Dropdowns & Speed Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
          {/* Chord A Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Select Chord 1:</label>
            <select
              value={chordA.id}
              onChange={(e) => {
                const found = GUITAR_CHORDS.find((c) => c.id === e.target.value);
                if (found) {
                  setChordA(found);
                  setIsPlaying(false);
                }
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#ffd89b] font-mono"
            >
              {GUITAR_CHORDS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.altName})
                </option>
              ))}
            </select>
          </div>

          {/* Chord B Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Select Chord 2:</label>
            <select
              value={chordB.id}
              onChange={(e) => {
                const found = GUITAR_CHORDS.find((c) => c.id === e.target.value);
                if (found) {
                  setChordB(found);
                  setIsPlaying(false);
                }
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#ffd89b] font-mono"
            >
              {GUITAR_CHORDS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.altName})
                </option>
              ))}
            </select>
          </div>

          {/* Speed Presets */}
          <div className="md:col-span-2 lg:col-span-1">
            <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-[#ffd89b]" />
              Transition Speed Preset:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Slow', value: 40 },
                { label: 'Medium', value: 65 },
                { label: 'Fast', value: 90 },
              ].map((preset) => {
                const pairKey1 = `${chordA.id}-${chordB.id}`;
                const pairKey2 = `${chordB.id}-${chordA.id}`;
                const isMastered =
                  (transitionSpeeds[pairKey1] || []).includes(preset.value) ||
                  (transitionSpeeds[pairKey2] || []).includes(preset.value);

                return (
                  <button
                    key={preset.value}
                    onClick={() => {
                      setBpm(preset.value);
                      setIsPlaying(false);
                    }}
                    className={`py-2 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                      bpm === preset.value
                        ? 'btn-theme-primary shadow-md'
                        : 'bg-slate-900 text-slate-300 hover:bg-[#19547b]/40'
                    }`}
                  >
                    <span>{preset.label}</span>
                    <div className="flex items-center gap-1 text-[10px]">
                      <span>{preset.value} BPM</span>
                      {isMastered && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* BPM Slider Control & Mark Learnt */}
        <div className="mt-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1 flex items-center gap-4 w-full">
            <span className="text-xs font-semibold text-slate-400 whitespace-nowrap">Tempo BPM:</span>
            <input
              type="range"
              min="30"
              max="120"
              value={bpm}
              onChange={(e) => {
                setBpm(parseInt(e.target.value));
                setIsPlaying(false);
              }}
              className="w-full accent-[#ffd89b] bg-slate-700 h-2 rounded-lg cursor-pointer"
            />
            <span className="text-xs font-bold text-[#ffd89b] bg-[#19547b]/30 px-3 py-1 rounded-lg border border-[#ffd89b]/30 font-mono">
              {bpm} BPM
            </span>
          </div>

          {[40, 65, 90].includes(bpm) && onToggleTransitionSpeedMastery && (
            <button
              onClick={() => onToggleTransitionSpeedMastery(chordA.id, chordB.id, bpm)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border cursor-pointer ${
                ((transitionSpeeds[`${chordA.id}-${chordB.id}`] || []).includes(bpm) || (transitionSpeeds[`${chordB.id}-${chordA.id}`] || []).includes(bpm))
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {((transitionSpeeds[`${chordA.id}-${chordB.id}`] || []).includes(bpm) || (transitionSpeeds[`${chordB.id}-${chordA.id}`] || []).includes(bpm))
                ? `Learnt at ${bpm} BPM`
                : `Mark Learnt at ${bpm} BPM`}
            </button>
          )}
        </div>
      </div>

      {/* Main Animation Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Virtual Fretboard with Live Motion */}
        <div className="lg:col-span-8">
          <div className="relative">
            <VirtualFretboard
              chord={displayChord}
              positionsOverride={getCurrentDisplayPositions()}
              anchorFingers={anchorFingers}
              numFrets={6}
              overlayContent={
                switchCountdown !== null ? (
                  <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm rounded-2xl">
                    <span className="text-8xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] animate-pulse">
                      {switchCountdown > 0 ? switchCountdown : "GO!"}
                    </span>
                  </div>
                ) : undefined
              }
              topContent={
                isPlaying ? (
                  <div className="mb-3 p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center gap-3 w-full">
                    <div className="flex flex-col items-center gap-2 w-full">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Beat Metronome</span>
                      <div className="flex items-center justify-center gap-2 w-full">
                        {[1, 2, 3, 4].map((b) => (
                          <div
                            key={b}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm transition-all transform ${
                              beat === b
                                ? b === 1
                                  ? 'btn-theme-primary scale-110 shadow-lg ring-2 ring-[#ffd89b]'
                                  : 'bg-[#19547b] text-white scale-105 shadow-md border border-[#ffd89b]/40'
                                : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                            {b}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-[#ffd89b] animate-pulse w-full text-center bg-slate-950/50 py-2 rounded-lg">
                      {beat === 1 && `Strumming ${currentChord.name}!`}
                      {beat === 2 && `Lifting fingers from ${currentChord.name}...`}
                      {beat === 3 && `Gliding towards ${nextChord.name}...`}
                      {beat === 4 && `Landing on ${nextChord.name}!`}
                    </div>
                  </div>
                ) : null
              }
            />
          </div>
        </div>

        {/* Right: Anchor Finger Analysis & Transition Walkthrough */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white pb-3 border-b border-slate-800 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-mid-accent" />
              Switch Analysis ({chordA.name} ↔ {chordB.name})
            </h3>

            {/* Anchor Finger Highlight Box */}
            <div className="mt-4 p-4 rounded-xl bg-slate-800/80 border border-slate-700">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                Anchor Fingers Identified:
              </h4>
              {anchorFingers.length > 0 ? (
                <p className="text-xs text-slate-200 mt-1">
                  Keep Finger <strong className="text-emerald-300">{anchorFingers.join(', ')}</strong> planted on the same fret! Do NOT lift this finger during the transition.
                </p>
              ) : (
                <p className="text-xs text-slate-400 mt-1">
                  No direct anchor fingers for this pair. Focus on keeping all fingers hovering 1 inch above the strings in a 'frozen C' shape.
                </p>
              )}
            </div>

            {/* Step by Step Transition Rule */}
            <div className="mt-4 space-y-2.5 text-xs text-slate-300">
              <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
                <strong className="text-[#ffd89b] block mb-0.5">Beat 1 (Strum & Hold):</strong>
                Strum down once firmly on Beat 1.
              </div>
              <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
                <strong className="text-mid-accent block mb-0.5">Beats 2 & 3 (The Glide):</strong>
                Release pressure without lifting fingers too high off the strings.
              </div>
              <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
                <strong className="text-emerald-400 block mb-0.5">Beat 4 (Land Together):</strong>
                Drop all fingers on the new chord shape simultaneously at Beat 4.
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              playChordStrum(chordA.positions, 'down');
              setTimeout(() => playChordStrum(chordB.positions, 'down'), 1000);
            }}
            className="mt-6 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-mid-accent" />
            Audio Preview: {chordA.name} ↔ {chordB.name}
          </button>
        </div>
      </div>
    </div>
  );
};
