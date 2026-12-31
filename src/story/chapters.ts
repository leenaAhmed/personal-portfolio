import type { MoveName } from '../motion/jellyMoves';
import type { ShapeName } from '../jelly/shapes';
import type { MoodName } from './palette';

export interface Link {
  label: string;
  href: string;
}

export interface Job {
  company: string;
  role: string;
  dates: string;
  text: string;
}

/** Something small to play with in a chapter. */
export interface Toy {
  move: MoveName;
  label: string;
  /** What to say after playing this many times. */
  score: (times: number) => string;
}

/** The jelly invites visitors to play, then sends them to the real app. */
export interface Invitation {
  ask: string;
  prize: string;
  /** A place where people can try the app without an account. */
  href: string;
}

export interface Chapter {
  id: string;
  /** The giant word behind the jelly. Short words look best. */
  word: string;
  /** What screen readers say, when it differs from `word`. */
  spokenWord?: string;
  /** Rest the jelly on this letter (0 is the first) like the dot of an i. Write that letter as ı. */
  dotOver?: number;
  shape: ShapeName;
  /** Where the jelly rests on wide screens: [0, 0] is top left, [1, 1] is bottom right. */
  restAt?: [x: number, y: number];
  mood: MoodName;
  /** The header link to underline here, when the chapter has none of its own. */
  partOf?: string;
  title: string;
  toy?: Toy;
  /** Needs a toy. */
  invitation?: Invitation;
  text?: string;
  tags?: string[];
  jobs?: Job[];
  /** The first link is a button, the others are plain links. */
  links?: Link[];
}

export const siteName = 'Lina';

export const navigation: Link[] = [
  { label: 'About', href: '#about' },
  { label: 'Jobs', href: '#jobs' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

/** The dot of Lina's i leaves her name, tries a few lives, and comes back as a heart. */
export const chapters: Chapter[] = [
  {
    id: 'top',
    word: 'Lına',
    spokenWord: 'Lina',
    dotOver: 1,
    shape: 'blob',
    mood: 'day',
    title: 'The dot on my\u00a0i never sits still.',
    text: "I'm Lina, a frontend engineer in Cairo. Scroll to see where it goes.",
  },
  {
    id: 'about',
    word: 'LEARN',
    shape: 'cube',
    restAt: [0.66, 0.4],
    mood: 'morning',
    title: 'First, it had to learn its shape.',
    toy: {
      move: 'disguise',
      label: 'Try another shape',
      score: (times) => (times < 9 ? '' : 'All nine!'),
    },
    text: 'Computer engineering at Al-Azhar, then frontend and mobile development at ITI. These are the tools that stuck.',
    tags: [
      'Angular',
      'React',
      'Next.js',
      'TypeScript',
      'NgRx',
      'RxJS',
      'Storybook',
      'Ionic',
      'Accessibility',
      'RTL',
    ],
  },
  {
    id: 'jobs',
    word: 'WORK',
    shape: 'donut',
    restAt: [0.4, 0.34],
    mood: 'day',
    title: 'Then it got a day job.',
    jobs: [
      {
        company: 'Softworxsolutions',
        role: 'Frontend Developer',
        dates: '2022 to 2023',
        text: 'Marketplace features in React and Angular, and the whole frontend of Tackle & Talk on my own.',
      },
      {
        company: 'MEDOC',
        role: 'Software Engineer',
        dates: '2023 to 2025',
        text: 'Medical software: white-label sites for 250+ healthcare providers, and a clinic dashboard for appointments, inventory and invoices.',
      },
      {
        company: 'MaxAB',
        role: 'Software Engineer',
        dates: '2025 to now',
        text: 'B2B dashboards used by thousands of retailers, and the move from Angular 12 to 18.',
      },
    ],
  },
  {
    id: 'projects',
    word: 'VERTÉA',
    shape: 'dumbbell',
    restAt: [0.6, 0.41],
    mood: 'night',
    title: 'After hours, it started lifting.',
    toy: {
      move: 'lift',
      label: 'Do a rep',
      score: (times) => {
        if (times === 1) return '1 rep';
        return times < 12 ? `${times} reps` : `${times} reps. Set done!`;
      },
    },
    invitation: {
      ask: 'Wanna lift? Click me!',
      prize: 'Strong! Now try the real app',
      href: 'https://vertea-pink.vercel.app/login',
    },
    text: 'I go to the gym and wanted to see my progress, so I built Vertéa. It remembers my last set, shows me 1,324 animated exercises, and logs every set from my phone.',
    tags: ['React', 'TypeScript', 'Express', 'SQLite'],
    links: [
      { label: 'Open Vertéa', href: 'https://vertea-pink.vercel.app' },
      { label: 'See the code', href: 'https://github.com/leenaAhmed/Verta-Fitness' },
    ],
  },
  {
    id: 'little',
    partOf: '#projects',
    word: 'Little',
    shape: 'sprout',
    restAt: [0.42, 0.39],
    mood: 'evening',
    title: 'Then it grew, little by little.',
    toy: {
      move: 'grow',
      label: 'Water it',
      score: (times) => (times < 7 ? `Day ${times}` : `Day ${times}. Siblings, beware.`),
    },
    invitation: {
      ask: 'So thirsty! Water me?',
      prize: 'I grew! Now try the real app',
      href: 'https://getlittle.vercel.app/?demo',
    },
    text: 'I wanted one place for my habits, and a way to challenge my siblings over them. So Little has weekly challenges between friends, and reminders in Egyptian Arabic. It works offline too.',
    tags: ['React', 'TypeScript', 'Supabase', 'PWA'],
    links: [
      { label: 'Open Little', href: 'https://getlittle.vercel.app' },
      { label: 'See the code', href: 'https://github.com/leenaAhmed/little-tracker' },
    ],
  },
  {
    id: 'ghorza',
    partOf: '#projects',
    word: 'GHORZA',
    spokenWord: 'Ghorza',
    shape: 'yarn',
    restAt: [0.6, 0.41],
    mood: 'morning',
    title: 'Then it got tangled up in yarn.',
    toy: {
      move: 'stitch',
      label: 'Make a stitch',
      score: (times) => {
        if (times === 1) return '1 stitch';
        return times < 10 ? `${times} stitches` : `${times} stitches. Row done!`;
      },
    },
    invitation: {
      ask: 'Wanna try a stitch?',
      prize: 'Lovely! Now pick a real pattern',
      href: 'https://ghorza-crochet.vercel.app/en',
    },
    text: 'I love to crochet, so I built Ghorza, Arabic for “stitch”. Swipe through ideas, or let it choose by your yarn and your time. It teaches beginners from zero and counts your rows, in Arabic or English.',
    tags: ['Next.js', 'React', 'TypeScript', 'RTL'],
    links: [
      { label: 'Open Ghorza', href: 'https://ghorza-crochet.vercel.app/en' },
      { label: 'See the code', href: 'https://github.com/leenaAhmed/Ghorza-Crochet-app' },
    ],
  },
  {
    id: 'play',
    partOf: '#projects',
    word: 'PLAY',
    shape: 'star',
    restAt: [0.6, 0.41],
    mood: 'day',
    title: 'Some days, it just wants to play.',
    toy: {
      move: 'spin',
      label: 'Spin it',
      score: (times) => (times < 5 ? '' : 'So dizzy!'),
    },
    text: 'I made this page to have fun with motion. It is one shape, drawn from scratch in a shader. Poke it. Try the letters too.',
    tags: ['WebGL', 'GLSL', 'GSAP', 'Canvas'],
  },
  {
    id: 'java',
    partOf: '#about',
    word: 'JAVA',
    shape: 'cup',
    restAt: [0.42, 0.41],
    mood: 'morning',
    title: "Right now, it's on its first cup of Java.",
    toy: {
      move: 'sip',
      label: 'Take a sip',
      score: (times) => {
        if (times === 1) return '1 sip';
        return times < 5 ? `${times} sips` : `${times} sips. Wide awake.`;
      },
    },
    text: "I'm learning Java one topic at a time. So far: OOP, collections, and a small mortgage calculator. My notes are open.",
    links: [{ label: 'See my notes', href: 'https://github.com/leenaAhmed/java-learning-path' }],
  },
  {
    id: 'hobbies',
    partOf: '#about',
    word: 'AIM',
    shape: 'arrow',
    restAt: [0.55, 0.4],
    mood: 'evening',
    title: 'Off duty, it goes wherever it likes.',
    toy: {
      move: 'shoot',
      label: 'Take a shot',
      score: (times) => {
        const points = [7, 9, 10, 8, 10][(times - 1) % 5];
        return points === 10 ? '10. Bullseye!' : `${points} points`;
      },
    },
    text: 'I used to do archery, with a real bow and arrow. I also travel, read, crochet and keep a journal. Mostly, I like discovering things.',
    tags: ['Archery', 'Travel', 'Books', 'Crochet', 'Journaling'],
  },
  {
    id: 'contact',
    word: 'Hı',
    spokenWord: 'Hi',
    dotOver: 1,
    shape: 'heart',
    mood: 'day',
    title: "Now it's back, with a bit more heart.",
    text: "That's me so far. What are you working on?",
    links: [
      { label: 'Write to me', href: 'mailto:leenaelhosary@gmail.com' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/lina-ahmed98' },
      { label: 'GitHub', href: 'https://github.com/leenaAhmed' },
    ],
  },
];
