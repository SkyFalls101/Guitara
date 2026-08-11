import { GuitarChord } from '../types';

export const GUITAR_CHORDS: GuitarChord[] = [
  // --- THE MAGIC FOUR ---
  {
    id: 'em',
    name: 'Em',
    altName: 'E Minor',
    category: 'magic4',
    difficulty: 'Easy',
    description: 'The easiest open chord on guitar. Uses only 2 fingers and all 6 strings ring open.',
    barreFret: undefined,
    anchorNotes: 'Middle finger on 5th string fret 2, Ring finger on 4th string fret 2.',
    tips: [
      'Arch your fingers in a tight C shape so you don\'t mute the open strings below.',
      'Place fingers close to the fretwire (not directly on top of it).',
      'On classical guitar, press with the very tip of your fingers.'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'open', isRoot: true },
      { stringNumber: 5, fret: 2, finger: 2, note: 'B', status: 'played' },
      { stringNumber: 4, fret: 2, finger: 3, note: 'E', status: 'played' },
      { stringNumber: 3, fret: 0, note: 'G', status: 'open' },
      { stringNumber: 2, fret: 0, note: 'B', status: 'open' },
      { stringNumber: 1, fret: 0, note: 'E', status: 'open' },
    ],
  },
  {
    id: 'g',
    name: 'G',
    altName: 'G Major',
    category: 'magic4',
    difficulty: 'Medium',
    description: 'The foundational brightness chord. Requires a gentle finger stretch across strings 6 and 1.',
    barreFret: undefined,
    anchorNotes: 'Ring or Pinky finger on 1st string fret 3. Middle on 6th string fret 3, Index on 5th string fret 2.',
    tips: [
      'Keep your wrist relaxed and slightly forward under the wider classical neck.',
      'Make sure your Index finger doesn\'t touch the 4th string.',
      'Strum all 6 strings boldly.'
    ],
    positions: [
      { stringNumber: 6, fret: 3, finger: 2, note: 'G', status: 'played', isRoot: true },
      { stringNumber: 5, fret: 2, finger: 1, note: 'B', status: 'played' },
      { stringNumber: 4, fret: 0, note: 'D', status: 'open' },
      { stringNumber: 3, fret: 0, note: 'G', status: 'open' },
      { stringNumber: 2, fret: 0, note: 'B', status: 'open' },
      { stringNumber: 1, fret: 3, finger: 3, note: 'G', status: 'played' },
    ],
  },
  {
    id: 'c',
    name: 'C',
    altName: 'C Major',
    category: 'magic4',
    difficulty: 'Medium',
    description: 'The diagonal anchor. Connects seamlessly with Am, Em, and G.',
    barreFret: undefined,
    anchorNotes: 'Index on string 2 fret 1. Middle on string 4 fret 2. Ring on string 5 fret 3.',
    tips: [
      'Mute or skip string 6 (Low E) when strumming—start your downstrum from string 5.',
      'Keep Index finger high on its tip so string 1 (High E) rings clearly!',
      'When switching to Am, your Index and Middle fingers remain unchanged!'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'muted' },
      { stringNumber: 5, fret: 3, finger: 3, note: 'C', status: 'played', isRoot: true },
      { stringNumber: 4, fret: 2, finger: 2, note: 'E', status: 'played' },
      { stringNumber: 3, fret: 0, note: 'G', status: 'open' },
      { stringNumber: 2, fret: 1, finger: 1, note: 'C', status: 'played' },
      { stringNumber: 1, fret: 0, note: 'E', status: 'open' },
    ],
  },
  {
    id: 'd',
    name: 'D',
    altName: 'D Major',
    category: 'magic4',
    difficulty: 'Easy',
    description: 'Forms a neat triangle on the top 3 thinnest strings. Bright and energetic.',
    barreFret: undefined,
    anchorNotes: 'Index on string 3 fret 2. Ring on string 2 fret 3. Middle on string 1 fret 2.',
    tips: [
      'Only strum strings 4, 3, 2, and 1. Do not strum strings 6 or 5.',
      'Place your Ring finger first when landing to quickly anchor the shape.',
      'Keep thumb centered behind the neck for stability.'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'muted' },
      { stringNumber: 5, fret: 0, note: 'A', status: 'muted' },
      { stringNumber: 4, fret: 0, note: 'D', status: 'open', isRoot: true },
      { stringNumber: 3, fret: 2, finger: 1, note: 'A', status: 'played' },
      { stringNumber: 2, fret: 3, finger: 3, note: 'D', status: 'played' },
      { stringNumber: 1, fret: 2, finger: 2, note: 'F#', status: 'played' },
    ],
  },

  // --- THE BACKUP THREE ---
  {
    id: 'am',
    name: 'Am',
    altName: 'A Minor',
    category: 'backup3',
    difficulty: 'Easy',
    description: 'Identical finger pattern to E Major, but shifted down by 1 string. Deep and soulful.',
    barreFret: undefined,
    anchorNotes: 'Index on string 2 fret 1. Middle on string 4 fret 2. Ring on string 3 fret 2.',
    tips: [
      'Strum from string 5 down.',
      'When switching between C and Am, keep Index & Middle fingers planted!',
      'Arch fingers high so string 1 rings out.'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'muted' },
      { stringNumber: 5, fret: 0, note: 'A', status: 'open', isRoot: true },
      { stringNumber: 4, fret: 2, finger: 2, note: 'E', status: 'played' },
      { stringNumber: 3, fret: 2, finger: 3, note: 'A', status: 'played' },
      { stringNumber: 2, fret: 1, finger: 1, note: 'C', status: 'played' },
      { stringNumber: 1, fret: 0, note: 'E', status: 'open' },
    ],
  },
  {
    id: 'a',
    name: 'A',
    altName: 'A Major',
    category: 'backup3',
    difficulty: 'Medium',
    description: 'Three fingers squeezed tightly into the 2nd fret on strings 4, 3, and 2.',
    barreFret: undefined,
    anchorNotes: 'Index on string 4 fret 2, Middle on string 3 fret 2, Ring on string 2 fret 2.',
    tips: [
      'Squeeze fingers close together in a straight row.',
      'On wide classical necks, this is very comfortable!',
      'Strum 5 strings from A down.'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'muted' },
      { stringNumber: 5, fret: 0, note: 'A', status: 'open', isRoot: true },
      { stringNumber: 4, fret: 2, finger: 1, note: 'E', status: 'played' },
      { stringNumber: 3, fret: 2, finger: 2, note: 'A', status: 'played' },
      { stringNumber: 2, fret: 2, finger: 3, note: 'C#', status: 'played' },
      { stringNumber: 1, fret: 0, note: 'E', status: 'open' },
    ],
  },
  {
    id: 'e',
    name: 'E',
    altName: 'E Major',
    category: 'backup3',
    difficulty: 'Easy',
    description: 'Full-bodied 6-string chord. Same shape as Am but shifted up 1 string.',
    barreFret: undefined,
    anchorNotes: 'Index on string 3 fret 1, Middle on string 5 fret 2, Ring on string 4 fret 2.',
    tips: [
      'Strum all 6 strings powerfully.',
      'Notice how shifting E down 1 string instantly forms Am!',
      'Keep thumb behind fret 2.'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'open', isRoot: true },
      { stringNumber: 5, fret: 2, finger: 2, note: 'B', status: 'played' },
      { stringNumber: 4, fret: 2, finger: 3, note: 'E', status: 'played' },
      { stringNumber: 3, fret: 1, finger: 1, note: 'G#', status: 'played' },
      { stringNumber: 2, fret: 0, note: 'B', status: 'open' },
      { stringNumber: 1, fret: 0, note: 'E', status: 'open' },
    ],
  },

  // --- EXTENDED CHORDS ---
  {
    id: 'dm',
    name: 'Dm',
    altName: 'D Minor',
    category: 'extended',
    difficulty: 'Medium',
    description: 'Somber and melancholic open chord.',
    barreFret: undefined,
    anchorNotes: 'Index on string 1 fret 1, Middle on string 3 fret 2, Ring on string 2 fret 3.',
    tips: [
      'Strum strings 4 to 1.',
      'Stretch Ring finger to fret 3 while keeping Index on fret 1.'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'muted' },
      { stringNumber: 5, fret: 0, note: 'A', status: 'muted' },
      { stringNumber: 4, fret: 0, note: 'D', status: 'open', isRoot: true },
      { stringNumber: 3, fret: 2, finger: 2, note: 'A', status: 'played' },
      { stringNumber: 2, fret: 3, finger: 3, note: 'D', status: 'played' },
      { stringNumber: 1, fret: 1, finger: 1, note: 'F', status: 'played' },
    ],
  },
  {
    id: 'fmaj7',
    name: 'Fmaj7',
    altName: 'F Major 7 (Easy F)',
    category: 'extended',
    difficulty: 'Medium',
    description: 'The easiest substitute for F Major that requires NO barre! Lush and acoustic.',
    barreFret: undefined,
    anchorNotes: 'Index on string 2 fret 1, Middle on string 3 fret 2, Ring on string 4 fret 3.',
    tips: [
      'Looks just like C Major, but move Middle & Ring fingers down by 1 string each!',
      'Strum top 4 strings (or 5 if open A sounds good).',
      'No barre finger needed!'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'muted' },
      { stringNumber: 5, fret: 0, note: 'A', status: 'muted' },
      { stringNumber: 4, fret: 3, finger: 3, note: 'F', status: 'played', isRoot: true },
      { stringNumber: 3, fret: 2, finger: 2, note: 'A', status: 'played' },
      { stringNumber: 2, fret: 1, finger: 1, note: 'C', status: 'played' },
      { stringNumber: 1, fret: 0, note: 'E', status: 'open' },
    ],
  },
  {
    id: 'cadd9',
    name: 'Cadd9',
    altName: 'C Add 9',
    category: 'extended',
    difficulty: 'Easy',
    description: 'Very modern chord used in acoustic rock and ballad strumming.',
    barreFret: undefined,
    anchorNotes: 'Ring & Pinky locked on strings 2 & 1 at fret 3!',
    tips: [
      'Lock Ring and Pinky on fret 3 on strings 2 and 1.',
      'Easily switch to G by moving Index & Middle up 1 string!'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'muted' },
      { stringNumber: 5, fret: 3, finger: 2, note: 'C', status: 'played', isRoot: true },
      { stringNumber: 4, fret: 2, finger: 1, note: 'E', status: 'played' },
      { stringNumber: 3, fret: 0, note: 'G', status: 'open' },
      { stringNumber: 2, fret: 3, finger: 3, note: 'D', status: 'played' },
      { stringNumber: 1, fret: 3, finger: 4, note: 'G', status: 'played' },
    ],
  },
  {
    id: 'f',
    name: 'F',
    altName: 'F Major (Full Barre)',
    category: 'barre',
    difficulty: 'Hard',
    description: 'The infamous F barre chord. Index finger lays across all 6 strings on fret 1.',
    barreFret: 1,
    anchorNotes: 'Index barre fret 1. Ring on string 5 fret 3, Pinky on string 4 fret 3, Middle on string 3 fret 2.',
    tips: [
      'Turn Index finger slightly on its side to use the bony edge.',
      'On classical guitar, barre chords are easier because strings are nylon, but fretboard is wider.',
      'Use Fmaj7 if you are not ready for barre yet!'
    ],
    positions: [
      { stringNumber: 6, fret: 1, finger: 1, note: 'F', status: 'played', isRoot: true },
      { stringNumber: 5, fret: 3, finger: 3, note: 'C', status: 'played' },
      { stringNumber: 4, fret: 3, finger: 4, note: 'F', status: 'played' },
      { stringNumber: 3, fret: 2, finger: 2, note: 'A', status: 'played' },
      { stringNumber: 2, fret: 1, finger: 1, note: 'C', status: 'played' },
      { stringNumber: 1, fret: 1, finger: 1, note: 'F', status: 'played' },
    ],
  },
  {
    id: 'bm',
    name: 'Bm',
    altName: 'B Minor (Barre)',
    category: 'barre',
    difficulty: 'Hard',
    description: 'Essential minor barre chord in key of D and G.',
    barreFret: 2,
    anchorNotes: 'Index barre fret 2 from string 5 down.',
    tips: [
      'Barre fret 2 starting from string 5.',
      'Place Middle on string 2 fret 3, Ring on string 4 fret 4, Pinky on string 3 fret 4.'
    ],
    positions: [
      { stringNumber: 6, fret: 0, note: 'E', status: 'muted' },
      { stringNumber: 5, fret: 2, finger: 1, note: 'B', status: 'played', isRoot: true },
      { stringNumber: 4, fret: 4, finger: 3, note: 'F#', status: 'played' },
      { stringNumber: 3, fret: 4, finger: 4, note: 'B', status: 'played' },
      { stringNumber: 2, fret: 3, finger: 2, note: 'D', status: 'played' },
      { stringNumber: 1, fret: 2, finger: 1, note: 'F#', status: 'played' },
    ],
  }
];
