import React from 'react';
import { SONGS_DATABASE } from '../data/songDatabase';
import { GUITAR_CHORDS } from '../data/chordsData';
import { UserProgress } from '../types';
import { TrendingUp, Award, Flame, CheckCircle2, Lock, Music, Sparkles, Play } from 'lucide-react';

interface ProgressTrackerProps {
  progress: UserProgress;
  onSelectSongToLearn?: (songTitle: string) => void;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  progress,
  onSelectSongToLearn,
}) => {
  const readinessPercent = Math.min(100, Math.max(0, progress.readinessScore));

  return (
    <div className="space-y-6">
      {/* Top Learning Curve Summary Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-[#ffd89b]" />
              Guitar Progress Tracker
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Track your open chord transition speeds, practice streak, and song readiness score.
            </p>
          </div>

          {/* Quick Stats Badges */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="p-2 sm:p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 text-center flex flex-col items-center justify-center">
              <div className="text-sm sm:text-lg font-bold text-[#ffd89b] font-mono whitespace-nowrap">
                {progress.streakDays} Days
              </div>
              <span className="text-[9px] sm:text-[11px] text-slate-400 font-medium uppercase tracking-wider">Practice Streak</span>
            </div>

            <div className="p-2 sm:p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 text-center flex flex-col items-center justify-center">
              <div className="text-sm sm:text-lg font-bold text-emerald-400 font-mono whitespace-nowrap">
                {progress.totalMinutesPracticed} m
              </div>
              <span className="text-[9px] sm:text-[11px] text-slate-400 font-medium uppercase tracking-wider">Logged Time</span>
            </div>

            <div className="p-2 sm:p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 text-center flex flex-col items-center justify-center">
              <div className="text-sm sm:text-lg font-bold text-[#ffd89b] font-mono whitespace-nowrap">
                {progress.masteredChords.length} / {GUITAR_CHORDS.length}
              </div>
              <span className="text-[9px] sm:text-[11px] text-slate-400 font-medium uppercase tracking-wider">Chords Unlocked</span>
            </div>
          </div>
        </div>

        {/* Readiness Score Progress Bar */}
        <div className="mt-6 p-4 rounded-xl bg-slate-800/60 border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#ffd89b]" />
              Song Playing Readiness Index
            </span>
            <span className="text-sm font-black text-[#ffd89b] font-mono">{readinessPercent}%</span>
          </div>
          {/* Progress Bar Container */}
          <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden p-0.5 border border-slate-700">
            <div
              className="bg-gradient-to-r from-[#19547b] via-[#ffd89b] to-emerald-400 h-full rounded-full transition-all duration-500 shadow-md"
              style={{ width: `${readinessPercent}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[11px] text-slate-400 mt-2 font-mono">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Chord Transition Matrix & Unlocked Songs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Transition Speed Matrix */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
            <Award className="w-5 h-5 text-sky-400" />
            Chord Transition Speed Benchmarks
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Target speed for strumming is 60+ BPM clean transitions.
          </p>

          <div className="space-y-2.5">
            {[
              { pair: 'G ➔ D', key1: 'g-d', key2: 'd-g' },
              { pair: 'C ➔ G', key1: 'c-g', key2: 'g-c' },
              { pair: 'Em ➔ C', key1: 'em-c', key2: 'c-em' },
              { pair: 'Am ➔ C', key1: 'am-c', key2: 'c-am' },
              { pair: 'D ➔ Am', key1: 'd-am', key2: 'am-d' },
            ].map((item, idx) => {
              const speeds = progress.transitionSpeeds[item.key1] || progress.transitionSpeeds[item.key2] || [];
              const hasSlow = speeds.includes(40);
              const hasMedium = speeds.includes(65);
              const hasFast = speeds.includes(90);
              const isPassing = hasMedium || hasFast;

              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-12 h-8 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center font-bold text-sky-400 text-xs font-mono shrink-0">
                      {item.pair}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">
                        {isPassing ? 'Ready for Songs!' : 'Keep Practicing'}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">Target: Medium (65 BPM)</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { label: 'Slow', bpm: 40, isTicked: hasSlow },
                      { label: 'Med', bpm: 65, isTicked: hasMedium },
                      { label: 'Fast', bpm: 90, isTicked: hasFast }
                    ].map(s => (
                      <div key={s.bpm} className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded border ${s.isTicked ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                        {s.label}
                        {s.isTicked && <CheckCircle2 className="w-3 h-3" />}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Unlocked Songs Catalog */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
            <Music className="w-5 h-5 text-sky-400" />
            Song Recommendation Unlocks
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Songs unlock automatically as your chord readiness score grows.
          </p>

          <div className="space-y-3">
            {SONGS_DATABASE.map((song) => {
              const isUnlocked = readinessPercent >= song.readinessThreshold;

              return (
                <div
                  key={song.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isUnlocked
                      ? 'bg-slate-800/80 border-slate-700 hover:border-sky-500/60'
                      : 'bg-slate-950/50 border-slate-800/80 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{song.title}</span>
                        <span className="text-xs text-slate-400">by {song.artist}</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-1">{song.description}</p>
                    </div>

                    {isUnlocked ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 whitespace-nowrap">
                        <CheckCircle2 className="w-3 h-3" /> Ready!
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1 whitespace-nowrap font-mono">
                        <Lock className="w-3 h-3" /> Requires {song.readinessThreshold}%
                      </span>
                    )}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">Chords:</span>
                      <div className="flex items-center gap-1">
                        {song.chordsNeeded.map((c, i) => (
                          <span
                            key={i}
                            className="px-1.5 py-0.5 rounded bg-slate-950 text-sky-300 text-[10px] font-bold font-mono border border-slate-800"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                      {song.capoFret > 0 && (
                        <span className="text-[10px] text-sky-400 font-semibold bg-sky-500/10 px-1.5 py-0.5 rounded border border-sky-500/20 font-mono">
                          Capo {song.capoFret}
                        </span>
                      )}
                    </div>

                    {isUnlocked && onSelectSongToLearn && (
                      <button
                        onClick={() => onSelectSongToLearn(song.title)}
                        className="text-[11px] font-bold text-[#ffd89b] hover:underline flex items-center gap-1"
                      >
                        Ask Tutor How To Play <Play className="w-3 h-3 fill-current" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
