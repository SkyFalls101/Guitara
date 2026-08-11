import React from 'react';
import { GuitarChord, FingerPosition } from '../types';
import { playGuitarNote, playChordStrum } from '../utils/audioSynth';
import { Volume2 } from 'lucide-react';

interface VirtualFretboardProps {
  chord?: GuitarChord;
  positionsOverride?: FingerPosition[];
  capoFret?: number;
  highlightedFinger?: number | number[];
  anchorFingers?: number[];
  interactiveNoteClicks?: boolean;
  numFrets?: number;
  startFret?: number;
  overlayContent?: React.ReactNode;
  topContent?: React.ReactNode;
}

export const VirtualFretboard: React.FC<VirtualFretboardProps> = ({
  chord,
  positionsOverride,
  capoFret = 0,
  highlightedFinger,
  anchorFingers = [],
  interactiveNoteClicks = true,
  numFrets = 6,
  startFret = 1,
  overlayContent,
  topContent,
}) => {
  const positions = positionsOverride || chord?.positions || [];

  // Strings 6 to 1 (Low E to High E)
  const strings = [6, 5, 4, 3, 2, 1];
  const stringNames = ['E', 'A', 'D', 'G', 'B', 'E'];
  const stringThicknesses = ['h-2.5', 'h-2', 'h-1.5', 'h-1', 'h-0.5', 'h-0.5']; // Low E thick, High E thin

  // Frets starting from startFret up to startFret + numFrets - 1
  const frets = Array.from({ length: numFrets }, (_, i) => startFret + i);

  const getFingerColor = (finger?: number, isAnchor = false) => {
    if (isAnchor) return 'bg-emerald-500 text-white ring-4 ring-emerald-300 dark:ring-emerald-900 animate-pulse';
    switch (finger) {
      case 1:
        return 'bg-[#19547b] text-white'; // Index
      case 2:
        return 'bg-amber-600 text-white'; // Middle
      case 3:
        return 'bg-purple-600 text-white'; // Ring
      case 4:
        return 'bg-rose-600 text-white'; // Pinky
      default:
        return 'bg-slate-700 text-white';
    }
  };

  const getFingerLabel = (pos: FingerPosition) => {
    return pos.finger ? `${pos.finger}` : 'T';
  };

  const legendContent = (
    <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#19547b]" /> 1 = Index
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-600" /> 2 = Middle
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-purple-600" /> 3 = Ring
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-rose-600" /> 4 = Pinky
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" /> Anchor
        </div>
      </div>
      <div className="text-slate-500 text-[10px] leading-tight max-w-[120px]">
        💡 Click any fret to hear its exact pitch sound
      </div>
    </div>
  );

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-5 shadow-xl text-white select-none w-full relative">
      {overlayContent}
      <div className="w-full flex flex-col">
        <div className="flex flex-col flex-1 w-full min-w-0">
          {topContent}
          {/* Header controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 text-xs uppercase tracking-widest">Virtual Fretboard</span>
              {chord && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#19547b]/40 text-[#ffd89b] border border-[#ffd89b]/30 font-mono">
                  {chord.name} {capoFret > 0 ? `(Capo ${capoFret})` : ''}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {chord && (
                <button
                  onClick={() => playChordStrum(positions, 'down', capoFret)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg btn-theme-primary text-xs active:scale-95 transition-all shadow-md"
                  title="Strum Chord Sound"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Strum
                </button>
              )}
            </div>
          </div>

          {/* Main Fretboard Graphic */}
          
          <div className="relative pb-2 scrollbar-theme w-full min-w-0 max-w-full overflow-x-auto">
            {/* Nut & Capo indicator */}
            <div className="min-w-[620px] relative">
              {/* Top String Status Markers (Muted / Open) above the Nut */}
              <div className="grid grid-cols-12 gap-0 mb-3 text-center text-xs font-mono">
                <div className="col-span-1 text-slate-500 font-semibold text-right pr-2">String</div>
                <div className="col-span-1 flex justify-center items-center text-slate-400 font-bold uppercase">
                  OPEN
                </div>
                <div
                  className="col-span-10 grid text-slate-500 text-xs text-center"
                  style={{ gridTemplateColumns: `repeat(${frets.length}, minmax(0, 1fr))` }}
                >
                  {frets.map((f) => (
                    <span key={f} className="font-semibold">
                      Fret {f}
                    </span>
                  ))}
                </div>
              </div>

              {/* Fretboard Wooden / Metallic Neck Container */}
              <div className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-2 border-slate-800 rounded-lg p-2 shadow-inner">
                {/* Capo Bar Overlay if active */}
                {capoFret > 0 && capoFret >= startFret && capoFret < startFret + numFrets && (
                  <div
                    className="absolute top-0 bottom-0 z-20 w-4 bg-gradient-to-r from-[#ffd89b] via-[#ffe3b8] to-[#19547b] border border-slate-950 rounded-sm shadow-2xl flex items-center justify-center text-[10px] font-black text-slate-950"
                    style={{
                      left: `calc(16.6% + ${(capoFret - startFret) * (83.3 / numFrets)}% + 10px)`,
                    }}
                  >
                    C
                  </div>
                )}

                {/* String Rows */}
                {strings.map((strNum, idx) => {
                  const stringPositions = positions.filter((p) => p.stringNumber === strNum);
                  const mainPos = stringPositions[0];
                  const strName = stringNames[idx];
                  const isMuted = mainPos?.status === 'muted';
                  const isOpen = mainPos?.status === 'open';

                  return (
                    <div key={strNum} className="relative flex items-center h-11 my-0.5 group">
                      {/* String Label */}
                      <div className="w-12 text-xs font-bold text-slate-400 flex items-center gap-1">
                        <span className="w-4 text-center">{strNum}</span>
                        <span className="text-[#ffd89b] font-mono">({strName})</span>
                      </div>

                      {/* Nut Area (Open / Muted indicator) */}
                      <div className="w-14 flex items-center justify-center border-r-4 border-slate-700 relative">
                        {isMuted && (
                          <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 font-mono font-bold text-xs flex items-center justify-center">
                            ✕
                          </span>
                        )}
                        {isOpen && (
                          <button
                            onClick={() => interactiveNoteClicks && playGuitarNote(strNum, capoFret)}
                            className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono font-bold text-xs flex items-center justify-center hover:bg-emerald-500 hover:text-slate-950 transition-colors shadow-sm"
                            title={`Open String ${strNum} Note`}
                          >
                            O
                          </button>
                        )}
                      </div>

                      {/* Fret cells & Strings across the neck */}
                      <div
                        className="flex-1 grid relative items-center"
                        style={{ gridTemplateColumns: `repeat(${frets.length}, minmax(0, 1fr))` }}
                      >
                        {/* Metal String Line */}
                        <div
                          className={`absolute left-0 right-0 z-0 bg-gradient-to-r from-slate-500 via-slate-300 to-slate-500 shadow-sm ${stringThicknesses[idx]}`}
                        />

                        {frets.map((fret) => {
                          const pos = stringPositions.find((p) => p.status === 'played' && p.fret === fret);
                          const isFretPlaced = !!pos;
                          const isAnchor = pos?.finger ? anchorFingers.includes(pos.finger) : false;
                          const isHighlighted = pos?.finger
                            ? Array.isArray(highlightedFinger)
                              ? highlightedFinger.includes(pos.finger)
                              : pos.finger === highlightedFinger
                            : false;

                          return (
                            <div
                              key={fret}
                              onClick={() => interactiveNoteClicks && playGuitarNote(strNum, fret + capoFret)}
                              className={`relative h-10 border-r border-slate-700/60 flex items-center justify-center cursor-pointer hover:bg-[#19547b]/20 transition-colors z-10 ${
                                fret === 3 || fret === 5 ? 'after:content-[""] after:absolute after:bottom-0.5 after:w-1.5 after:h-1.5 after:bg-slate-600/40 after:rounded-full' : ''
                              }`}
                            >
                              {/* Finger Placement Badge */}
                              {isFretPlaced && pos && (
                                <div
                                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shadow-lg border border-white/20 transition-all transform scale-100 ${getFingerColor(
                                    pos.finger,
                                    isAnchor
                                  )} ${isHighlighted ? 'ring-4 ring-[#ffd89b] scale-110 shadow-[0_0_12px_rgba(255,216,155,0.5)]' : ''}`}
                                >
                                  {getFingerLabel(pos)}
                                  {pos.isRoot && (
                                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#ffd89b] border border-slate-950" title="Root Note" />
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          {legendContent}
        </div>
      </div>
    </div>
  );
};
