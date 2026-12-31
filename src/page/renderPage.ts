import {
  navigation,
  siteName,
  type Chapter,
  type Job,
  type Link,
  type Toy,
} from '../story/chapters';
import { moods, type Mood } from '../story/palette';
import { element } from './elements';

/** A chapter on the page: its story, its elements, and the sizes measured by `measurePage`. */
export interface ChapterView {
  chapter: Chapter;
  mood: Mood;
  section: HTMLElement;
  wordLayer: HTMLElement;
  letters: HTMLElement[];
  copyLayer: HTMLElement;
  copy: HTMLElement;
  titleWords: HTMLElement[];
  toy?: HTMLElement;
  toyScore?: HTMLElement;
  drip?: SVGSVGElement;
  wordSize: number;
  /** Left edge of each letter on the page. */
  letterLefts: number[];
  wordMiddle: number;
  height: number;
}

function renderLink({ label, href }: Link, index: number) {
  const link = element('a', { className: index === 0 ? 'button' : 'plain-link', href }, label);
  if (href.startsWith('http')) Object.assign(link, { target: '_blank', rel: 'noopener' });
  return link;
}

const renderJob = (job: Job) =>
  element(
    'li',
    {},
    element('h3', {}, job.company),
    element('p', { className: 'role' }, `${job.role}, ${job.dates}`),
    element('p', {}, job.text),
  );

/** Hidden until `setUpToys` runs, because it needs the jelly. */
function renderToy({ label }: Toy) {
  const score = element('output', {});
  const toy = element(
    'div',
    { className: 'toy', hidden: true },
    element('button', {}, label),
    score,
  );
  return { toy, toyScore: score };
}

function renderDrip(color: string) {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const drip = document.createElementNS(svgNamespace, 'svg');
  drip.setAttribute('class', 'drip');
  drip.setAttribute('viewBox', '0 0 100 1');
  drip.setAttribute('preserveAspectRatio', 'none');
  drip.setAttribute('aria-hidden', 'true');
  drip.style.fill = color;
  drip.append(document.createElementNS(svgNamespace, 'path'));
  return drip;
}

function renderChapter(chapter: Chapter, previous?: Chapter): ChapterView {
  const mood = moods[chapter.mood];

  const letters = [...chapter.word].map((letter) => {
    const span = element('span', {}, letter);
    span.ariaHidden = 'true';
    return span;
  });
  const word = element(previous ? 'h2' : 'h1', { className: 'word' }, ...letters);
  word.ariaLabel = chapter.spokenWord ?? chapter.word;
  const wordLayer = element('div', { className: 'word-layer' }, word);

  const titleWords = chapter.title.split(' ').map((text) => element('span', {}, text));
  const title = element('p', { className: 'title' });
  titleWords.forEach((titleWord) =>
    title.append(element('span', { className: 'mask' }, titleWord), ' '),
  );

  const { toy, toyScore } = chapter.toy ? renderToy(chapter.toy) : {};
  const headline = element('div', {}, title, toy);

  const { text, tags, links, jobs } = chapter;
  const details = element(
    'div',
    { className: 'details' },
    text && element('p', {}, text),
    tags && element('ul', { className: 'tags' }, ...tags.map((tag) => element('li', {}, tag))),
    links && element('div', { className: 'links' }, ...links.map(renderLink)),
  );
  const copy = element(
    'div',
    { className: 'copy' },
    headline,
    details.hasChildNodes() && details,
    jobs && element('ol', { className: 'jobs' }, ...jobs.map(renderJob)),
  );
  const copyLayer = element('div', { className: 'copy-layer' }, copy);

  const drip = previous && renderDrip(moods[previous.mood].ground);
  const section = element('section', { id: chapter.id }, wordLayer, drip, copyLayer);
  section.style.setProperty('--ground', mood.ground);
  section.style.setProperty('--word', mood.word);
  section.style.setProperty('--ink', mood.ink);

  const sizes = { wordSize: 0, letterLefts: [], wordMiddle: 0, height: 0 };
  return {
    chapter,
    mood,
    section,
    wordLayer,
    letters,
    copyLayer,
    copy,
    titleWords,
    toy,
    toyScore,
    drip,
    ...sizes,
  };
}

export function renderPage(chapters: Chapter[]) {
  const header = document.querySelector<HTMLElement>('#header')!;
  header.append(
    element('a', { className: 'home', href: '#top' }, siteName),
    element('nav', {}, ...navigation.map(({ label, href }) => element('a', { href }, label))),
  );

  const views = chapters.map((chapter, index) => renderChapter(chapter, chapters[index - 1]));
  document.querySelector('#story')!.append(...views.map((view) => view.section));
  return views;
}
