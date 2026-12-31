import '@fontsource/chango/latin.css';
import '@fontsource-variable/figtree/wght.css';
import './styles/base.css';
import './styles/header.css';
import './styles/chapter.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loadJellyRenderer } from './jelly/renderer';
import { animateChapters, dotCueSeconds, playOpening } from './motion/chapterEntrances';
import { createHeader } from './motion/header';
import { createJellyActor, type JellyActor } from './motion/jellyActor';
import { showJobsOneByOne } from './motion/jobsOneByOne';
import { squashLettersOnHover } from './motion/letters';
import { trackPointer } from './motion/pointer';
import { prefersCalm } from './motion/preferences';
import { setUpToys } from './motion/toys';
import { dripLength, readScroll } from './motion/scroll';
import { measurePage, page } from './page/measurePage';
import { renderPage } from './page/renderPage';
import { chapters } from './story/chapters';

const views = renderPage(chapters);
const updateHeader = createHeader(views);
const canvas = document.querySelector<HTMLCanvasElement>('#jelly-canvas')!;
let jelly: JellyActor | null = null;
let toys: ReturnType<typeof setUpToys> | null = null;

function layout() {
  measurePage(views);
  toys?.placeInvitations();
  measurePage(views); // a bubble can make the text taller
  jelly?.repaint();
  ScrollTrigger.refresh();
}

function onFrame(time: number) {
  const scroll = readScroll(views);
  updateHeader(scroll.tops);
  views.forEach(({ drip }, i) => {
    if (drip) drip.style.height = `${dripLength(scroll.tops[i])}px`;
  });
  jelly?.update(time, scroll);
}

function relayoutOnResize() {
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  let timer = 0;
  window.addEventListener('resize', () => {
    // Phones also "resize" when the address bar hides. Ignore that.
    const onlyAddressBar =
      isTouch && innerWidth === page.width && Math.abs(innerHeight - page.height) < 120;
    if (onlyAddressBar) return;
    clearTimeout(timer);
    timer = window.setTimeout(layout, 120);
  });
}

/** The page works before the jelly is ready. It joins as soon as it can. */
async function bringInJelly() {
  const letTheNameLand = new Promise((done) => gsap.delayedCall(dotCueSeconds, done));
  const [renderer] = await Promise.all([loadJellyRenderer(canvas), letTheNameLand]);
  if (!renderer) return;
  jelly = createJellyActor(renderer, views);
  jelly.repaint();
  if (!prefersCalm) jelly.appear();
}

async function start() {
  // Words are measured and painted, so their font has to be ready first.
  await Promise.allSettled([
    document.fonts.load('100px Chango', 'LÉı'),
    document.fonts.load('18px "Figtree Variable"'),
  ]);
  if (!prefersCalm) {
    toys = setUpToys(views, () => jelly);
    showJobsOneByOne(views, () => jelly?.move('spin'));
  }
  layout();
  relayoutOnResize();
  gsap.ticker.add(onFrame);
  bringInJelly();
  if (prefersCalm) return;

  trackPointer();
  squashLettersOnHover(views);
  animateChapters(views);
  playOpening(views[0]);
}

start();
