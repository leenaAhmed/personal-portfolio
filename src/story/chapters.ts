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
  title: string;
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
    links: [
      { label: 'Follow the dot', href: '#about' },
      { label: 'Skip to projects', href: '#projects' },
    ],
  },
  {
    id: 'about',
    word: 'LEARN',
    shape: 'cube',
    restAt: [0.66, 0.4],
    mood: 'morning',
    title: 'First, it had to learn its shape.',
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
        text: 'White-label sites for 250+ healthcare providers, and a clinic dashboard for appointments, inventory and invoices.',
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
    text: 'Vertéa is a training app that remembers your last set. Pick or build a program, follow 1,324 animated exercises, and log every set from your phone.',
    tags: ['React', 'TypeScript', 'Express', 'SQLite'],
    links: [{ label: 'See the code', href: 'https://github.com/leenaAhmed/Verta-Fitness' }],
  },
  {
    id: 'little',
    word: 'Little',
    shape: 'sprout',
    restAt: [0.42, 0.39],
    mood: 'evening',
    title: 'Then it grew, little by little.',
    text: 'Little is a habit tracker with reminders in Egyptian Arabic and weekly challenges between friends. It keeps working offline.',
    tags: ['React', 'TypeScript', 'Supabase', 'PWA'],
    links: [
      { label: 'Open Little', href: 'https://getlittle.vercel.app' },
      { label: 'See the code', href: 'https://github.com/leenaAhmed/little-tracker' },
    ],
  },
  {
    id: 'play',
    word: 'PLAY',
    shape: 'star',
    restAt: [0.6, 0.41],
    mood: 'morning',
    title: 'By morning, it just wanted to play.',
    text: 'This page is one shape, drawn from scratch in a shader. Poke it. Try the letters too.',
    tags: ['WebGL', 'GLSL', 'GSAP', 'Canvas'],
  },
  {
    id: 'contact',
    word: 'Hı',
    spokenWord: 'Hi',
    dotOver: 1,
    shape: 'heart',
    mood: 'day',
    title: "Now it's back, with a bit more heart.",
    text: "If you have something in mind, I'd love to hear it.",
    links: [
      { label: 'Write to me', href: 'mailto:leenaelhosary@gmail.com' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/lina-ahmed98' },
      { label: 'GitHub', href: 'https://github.com/leenaAhmed' },
    ],
  },
];
