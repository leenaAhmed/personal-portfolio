/** The whole site uses these six colours and nothing else. */
export const palette = {
  cream: '#fff1e6',
  blush: '#ffc4d3',
  pink: '#ff5c8f',
  cherry: '#ff2a3c',
  plum: '#6b1240',
  berry: '#3a0823',
} as const;

/** The jelly is the main character, so it never changes colour. */
export const jellyColor = palette.cherry;

export interface Mood {
  ground: string;
  word: string;
  ink: string;
  /** 0 is clear jelly, 0.6 is almost solid. Dark grounds need more to keep the jelly bright. */
  jellyDensity: number;
}

/** The time of day in the story. Each chapter picks one. */
export const moods = {
  day: { ground: palette.pink, word: palette.cream, ink: palette.berry, jellyDensity: 0 },
  morning: { ground: palette.blush, word: palette.plum, ink: palette.berry, jellyDensity: 0.1 },
  evening: { ground: palette.plum, word: palette.blush, ink: palette.cream, jellyDensity: 0.4 },
  night: { ground: palette.berry, word: palette.pink, ink: palette.cream, jellyDensity: 0.45 },
} satisfies Record<string, Mood>;

export type MoodName = keyof typeof moods;
