import { SongRecommendation } from '../types';

export const SONGS_DATABASE: SongRecommendation[] = [
  {
    id: 'song-stand-by-me',
    title: 'Stand By Me',
    artist: 'Ben E. King / Covers',
    genre: 'Soul / Classic',
    chordsNeeded: ['G', 'Em', 'C', 'D'],
    capoFret: 2,
    difficulty: 'Easy',
    strummingPattern: 'D - - - D - D U',
    readinessThreshold: 40,
    description: 'The ultimate beginner song! Uses the Magic 4 chords in a classic looping progression: G - Em - C - D.'
  },
  {
    id: 'song-riptide',
    title: 'Riptide',
    artist: 'Vance Joy',
    genre: 'Indie',
    chordsNeeded: ['Am', 'G', 'C'],
    capoFret: 1,
    difficulty: 'Easy',
    strummingPattern: 'D - D U - U D U',
    readinessThreshold: 50,
    description: 'Uses only 3 simple chords (Am, G, C) with an energetic strumming pattern!'
  },
  {
    id: 'song-perfect',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    genre: 'Ballad',
    chordsNeeded: ['G', 'Em', 'C', 'D'],
    capoFret: 1,
    difficulty: 'Easy',
    strummingPattern: 'D - D - D - (3/4 Waltz)',
    readinessThreshold: 55,
    description: 'Sweeping ballad built entirely on G, Em, C, and D. Great for romantic acoustic strumming.'
  },
  {
    id: 'song-count-on-me',
    title: 'Count On Me',
    artist: 'Bruno Mars',
    genre: 'Acoustic',
    chordsNeeded: ['C', 'Em', 'Am', 'G', 'Fmaj7'],
    capoFret: 0,
    difficulty: 'Medium',
    strummingPattern: 'D - D U - U D U',
    readinessThreshold: 65,
    description: 'Uplifting track incorporating C, Em, Am, G, and the easy Fmaj7 chord.'
  },
  {
    id: 'song-let-it-be',
    title: 'Let It Be',
    artist: 'The Beatles',
    genre: 'Classic',
    chordsNeeded: ['C', 'G', 'Am', 'Fmaj7'],
    capoFret: 0,
    difficulty: 'Medium',
    strummingPattern: 'D - D - D - D -',
    readinessThreshold: 60,
    description: 'Timeless anthem. Seamless transition from C to G, Am, and Fmaj7.'
  },
  {
    id: 'song-wonderwall',
    title: 'Wonderwall',
    artist: 'Oasis',
    genre: 'Acoustic Rock',
    chordsNeeded: ['Em', 'G', 'D', 'Cadd9'],
    capoFret: 2,
    difficulty: 'Medium',
    strummingPattern: 'D - D - D U D U D - D U',
    readinessThreshold: 70,
    description: 'Famous for keeping Ring and Pinky fingers anchored on fret 3 throughout the entire song!'
  }
];
