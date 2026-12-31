import '@fontsource/chango/latin.css';
import '@fontsource-variable/figtree/wght.css';
import './styles/base.css';
import './styles/header.css';
import './styles/chapter.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createJellyRenderer } from './jelly/renderer';
import { animateChapters, playOpening } from './motion/chapterEntrances';
import { createHeader } from './motion/header';
import { createJellyActor } from './motion/jellyActor';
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
const renderer = createJellyRenderer(document.querySelector<HTMLCanvasElement>('#jelly-canvas')!);
const jelly = renderer && createJellyActor(renderer, views);

function layout() {
  measurePage(views);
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

async function start() {
  // Words are measured and painted, so their font has to be ready first.
  await Promise.allSettled([
    document.fonts.load('100px Chango', 'LÉı'),
    document.fonts.load('18px "Figtree Variable"'),
  ]);
  if (jelly && !prefersCalm) setUpToys(views, jelly);
  layout();
  relayoutOnResize();
  gsap.ticker.add(onFrame);
  if (prefersCalm) return;

  trackPointer();
  squashLettersOnHover(views);
  animateChapters(views);
  playOpening(views[0], jelly?.body ?? {});
}

start();
