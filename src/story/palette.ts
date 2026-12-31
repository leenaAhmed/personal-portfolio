/** The whole site uses these seven colours and nothing else. Think of an ice cream counter. */
export const palette = {
  vanilla: '#fff3dc',
  strawberryMilk: '#f8d3cb',
  pistachio: '#c9d6a5',
  sorbet: '#de7480',
  raspberry: '#e4536a',
  cherry: '#7f2138',
  darkCherry: '#4f1829',
} as const;

/** The jelly is the main character, so it never changes colour. */
export const jellyColor = palette.raspberry;

export interface Mood {
  ground: string;
  word: string;
  ink: string;
  /** 0 is clear jelly, 0.6 is almost solid. Dark grounds need more to keep the jelly bright. */
  jellyDensity: number;
}

/** The time of day in the story. Each chapter picks one. */
export const moods = {
  day: {
    ground: palette.strawberryMilk,
    word: palette.cherry,
    ink: palette.darkCherry,
    jellyDensity: 0.12,
  },
  morning: {
    ground: palette.vanilla,
    word: palette.sorbet,
    ink: palette.darkCherry,
    jellyDensity: 0.12,
  },
  evening: {
    ground: palette.pistachio,
    word: palette.cherry,
    ink: palette.darkCherry,
    jellyDensity: 0.16,
  },
  night: {
    ground: palette.darkCherry,
    word: palette.strawberryMilk,
    ink: palette.vanilla,
    jellyDensity: 0.4,
  },
} satisfies Record<string, Mood>;

export type MoodName = keyof typeof moods;
