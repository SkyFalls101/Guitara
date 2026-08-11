import React, { useState } from 'react';
import { GUITAR_CHORDS } from '../data/chordsData';
import { GuitarChord } from '../types';
import { VirtualFretboard } from './VirtualFretboard';
import { playChordStrum } from '../utils/audioSynth';
import { Volume2, Sparkles, Sliders, Info, ArrowRight, BookOpen, Music, CheckCircle2 } from 'lucide-react';

interface ChordChartPanelProps {
  onSelectChordForSwitch?: (chordA: GuitarChord, chordB?: GuitarChord) => void;
  masteredChords?: string[];
  onToggleChordMastery?: (chordId: string) => void;
}

export const ChordChartPanel: React.FC<ChordChartPanelProps> = ({ onSelectChordForSwitch, masteredChords = [], onToggleChordMastery }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedChord, setSelectedChord] = useState<GuitarChord>(GUITAR_CHORDS[0]); // Em default
  const [capoFret, setCapoFret] = useState<number>(0);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredChords = GUITAR_CHORDS.filter((chord) => {
    const matchesCategory = activeCategory === 'all' || chord.category === activeCategory;
    const matchesSearch =
      chord.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chord.altName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Category Filter */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-sky-400" />
              Interactive Chord Charts & Library
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Explore essential open chords, finger placements, and capo key transposition.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Search chord (e.g., G, C, Em)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeCategory === 'all'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-[#19547b]/50 hover:text-white border border-slate-700/60'
            }`}
          >
            All Chords ({GUITAR_CHORDS.length})
          </button>
          <button
            onClick={() => setActiveCategory('magic4')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeCategory === 'magic4'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-[#19547b]/50 hover:text-white border border-slate-700/60'
            }`}
          >
            The Magic Four (Em, G, C, D)
          </button>
          <button
            onClick={() => setActiveCategory('backup3')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeCategory === 'backup3'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-[#19547b]/50 hover:text-white border border-slate-700/60'
            }`}
          >
            Backup Three (Am, A, E)
          </button>
          <button
            onClick={() => setActiveCategory('extended')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeCategory === 'extended'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-[#19547b]/50 hover:text-white border border-slate-700/60'
            }`}
          >
            Extended (Fmaj7, Dm, Cadd9)
          </button>
          <button
            onClick={() => setActiveCategory('barre')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeCategory === 'barre'
                ? 'btn-theme-primary shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-[#19547b]/50 hover:text-white border border-slate-700/60'
            }`}
          >
            Barre Chords (F, Bm)
          </button>
        </div>

        {/* Chord Grid Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-4">
          {filteredChords.map((chord) => {
            const isSelected = selectedChord.id === chord.id;
            return (
              <div
                key={chord.id}
                onClick={() => setSelectedChord(chord)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#19547b]/40 to-slate-900 border-[#ffd89b] ring-2 ring-[#ffd89b]/40 shadow-lg'
                    : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg font-bold text-white">{chord.name}</span>
                    {masteredChords.includes(chord.id) && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      chord.difficulty === 'Easy'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : chord.difficulty === 'Medium'
                        ? 'bg-[#19547b]/40 text-[#ffd89b] border border-[#ffd89b]/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {chord.difficulty}
                  </span>
                </div>

                <div className="text-xs text-slate-400 mt-1 line-clamp-1">{chord.altName}</div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playChordStrum(chord.positions, 'down', capoFret);
                  }}
                  className="mt-3 w-full py-1.5 rounded-lg bg-slate-700/80 hover:bg-[#ffd89b] hover:text-slate-950 text-slate-200 text-xs font-bold flex items-center justify-center gap-1 transition-all"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Listen
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Chord Detailed Inspector */}
      {selectedChord && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Virtual Fretboard View */}
          <div className="lg:col-span-7">
            <VirtualFretboard chord={selectedChord} capoFret={capoFret} numFrets={6} />
          </div>

          {/* Right Column: Finger Placement & Classical Guitar Tips */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    {selectedChord.name}
                    <span className="text-sm font-normal text-slate-400">({selectedChord.altName})</span>
                  </h3>
                  <span className="text-[10px] uppercase tracking-widest text-[#ffd89b] font-bold">{selectedChord.category.toUpperCase()} CHORD</span>
                </div>

                <button
                  onClick={() => playChordStrum(selectedChord.positions, 'down', capoFret)}
                  className="px-4 py-2 rounded-xl btn-theme-primary font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95"
                >
                  <Volume2 className="w-4 h-4" />
                  Strum Chord
                </button>
              </div>

              {/* Capo Transposer Tool */}
              <div className="mt-4 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-sky-400" />
                    Capo Position Simulator:
                  </label>
                  <span className="text-xs font-bold text-sky-300 bg-sky-500/20 px-2 py-0.5 rounded border border-sky-500/30 font-mono">
                    {capoFret === 0 ? 'No Capo' : `Capo on Fret ${capoFret}`}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="7"
                  value={capoFret}
                  onChange={(e) => setCapoFret(parseInt(e.target.value))}
                  className="w-full accent-sky-500 bg-slate-700 h-2 rounded-lg cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-2">
                  Clamp capo on fret {capoFret} to raise pitch without changing finger shape! Perfect for matching song keys.
                </p>
              </div>

              {/* Anchor Finger Placement Instructions */}
              <div className="mt-4 space-y-3">
                <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                  <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    Anchor Finger Placement:
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedChord.anchorNotes}</p>
                </div>
              </div>
            </div>

            {/* Quick action to test switching */}
            <div className="mt-6 space-y-3">
              {onSelectChordForSwitch && (
                <button
                  onClick={() => onSelectChordForSwitch(selectedChord)}
                  className="w-full py-3 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 hover:bg-sky-400 shadow-lg shadow-sky-500/20 transition-all cursor-pointer"
                >
                  <span>Practice Switching with {selectedChord.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              {onToggleChordMastery && (
                <button
                  onClick={() => onToggleChordMastery(selectedChord.id)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                    masteredChords.includes(selectedChord.id)
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {masteredChords.includes(selectedChord.id) ? 'Learnt! Click to undo' : 'Mark as Learnt'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
