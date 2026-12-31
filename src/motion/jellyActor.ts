import gsap from 'gsap';
import { dripWaves } from '../jelly/drip';
import type { JellyRenderer } from '../jelly/renderer';
import { shapeNumber } from '../jelly/shapes';
import { isNarrow, page } from '../page/measurePage';
import { paintChapter } from '../page/paintChapter';
import type { ChapterView } from '../page/renderPage';
import { jellyColor } from '../story/palette';
import { createMoves, createMoveState, type MoveName } from './jellyMoves';
import { bumpWord, squashLetters } from './letters';
import { pointer } from './pointer';
import { prefersCalm } from './preferences';
import { dripLength, type ScrollState } from './scroll';

const { interpolate, clamp, splitColor } = gsap.utils;
const color = splitColor(jellyColor).map((channel) => channel / 255);
const flightEase = gsap.parseEase('power2.inOut');

const jumpHeight = 0.12; // share of the screen height
const hopHeight = 0.24; // share of the jelly's radius
const dropletRadius = 0.17;
const dashPath = { x: 1, y: 0.45 }; // in page widths, along the arrow
const liftHeight = 0.32; // share of the jelly's radius

interface Pose {
  x: number;
  y: number;
  radius: number;
}

/** Where the jelly rests in a chapter. */
export function restingPose({
  chapter,
  letters,
  letterLefts,
  wordSize,
  wordMiddle,
}: ChapterView): Pose {
  if (chapter.dotOver !== undefined) {
    const letter = letters[chapter.dotOver];
    const letterTop = wordMiddle - wordSize * 0.2;
    const roomAbove = (letterTop - 24) / 1.85;
    const radius = Math.min(Math.max(wordSize * 0.27, page.width * 0.17), roomAbove);
    const x = letterLefts[chapter.dotOver] + letter.offsetWidth / 2;
    return { x, y: letterTop - radius * 0.76, radius };
  }

  const radius = Math.min(page.width * 0.34, page.height * 0.29);
  if (isNarrow()) {
    const aboveWord = wordMiddle - wordSize * 0.3 - radius * 0.7;
    return { x: page.width / 2, y: Math.max(aboveWord, radius + 40), radius };
  }
  const [x, y] = chapter.restAt ?? [0.5, 0.43];
  return { x: page.width * x, y: page.height * y, radius };
}

/** Plays the main character: moves the jelly through the story and reacts to the visitor. */
export function createJellyActor(renderer: JellyRenderer, views: ChapterView[]) {
  const body = {
    grow: prefersCalm ? 1 : 0,
    ripple: 0,
    squash: 0,
    hop: 0,
    hopSquash: 0,
    leanX: 0,
    leanY: 0,
    dropletX: 1.5,
    dropletY: 0.9,
  };
  const played = createMoveState();
  const { moves, reset: stopPlaying } = createMoves(played);
  let currentPose: Pose = { x: 0, y: 0, radius: 0 };
  let pictures: WebGLTexture[] = [];
  let position = 0;
  let landedOn = 0;
  let hasLeft = false;
  let lastCalmFrame = '';

  const hop = createHop();

  /** The restless little jump while the jelly is the dot of an i. */
  function createHop() {
    const pressLetter = () => {
      const view = views[landedOn];
      if (view.chapter.dotOver !== undefined) squashLetters(view.letters[view.chapter.dotOver]);
    };
    return gsap
      .timeline({ paused: true, repeat: -1, delay: 1.2, repeatDelay: 2.4 })
      .to(body, { hopSquash: -0.28, duration: 0.2, ease: 'power2.out' })
      .to(body, { hop: 1, hopSquash: 0.2, duration: 0.3, ease: 'power2.out' })
      .to(body, { hop: 0, duration: 0.26, ease: 'power2.in' })
      .call(pressLetter)
      .to(body, { hopSquash: -0.3, duration: 0.08 })
      .to(body, { hopSquash: 0, duration: 1.1, ease: 'elastic.out(1.2, 0.3)' });
  }

  function repaint() {
    pictures = views.map((view, i) => renderer.uploadPicture(paintChapter(view), pictures[i]));
    renderer.resize(page.width, page.height);
    lastCalmFrame = '';
  }

  function appear() {
    gsap.to(body, { grow: 1, duration: 1.5, ease: 'elastic.out(1, 0.4)' });
  }

  function poke(strength = 1) {
    if (prefersCalm) return;
    gsap.fromTo(
      body,
      { squash: -0.42 * strength },
      { squash: 0, duration: 1.5, ease: 'elastic.out(1.2, 0.25)', overwrite: 'auto' },
    );
    gsap.fromTo(
      body,
      { ripple: strength },
      { ripple: 0, duration: 1.3, ease: 'power2.out', overwrite: 'auto' },
    );
  }

  function noticeLanding(pose: Pose) {
    if (prefersCalm) return;
    const nearest = Math.round(position);
    const isResting = Math.abs(position - nearest) < 0.04;

    if (Math.abs(position - landedOn) > 0.04 && !hasLeft) {
      hasLeft = true;
      stopPlaying();
    }
    if (isResting) hasLeft = false;
    if (isResting && nearest !== landedOn) {
      landedOn = nearest;
      poke(0.7);
      bumpWord(views[nearest], pose.x);
    }

    const shouldHop = isResting && body.grow > 0.99 && views[nearest].chapter.dotOver !== undefined;
    if (shouldHop && hop.paused()) hop.restart(true);
    if (!shouldHop && !hop.paused()) {
      hop.pause();
      gsap.to(body, { hop: 0, hopSquash: 0, duration: 0.2 });
    }
  }

  /** The droplet follows the cursor, or circles the jelly when there isn't one. */
  function moveDroplet(time: number, { x, y, radius }: Pose) {
    const target = pointer.isOnPage
      ? { x: (pointer.x - x) / radius, y: (y - pointer.y) / radius }
      : { x: Math.cos(time * 0.7) * 1.12, y: Math.sin(time * 0.9) * 0.95 };
    const distance = Math.max(1, Math.hypot(target.x, target.y));
    body.dropletX += (target.x - body.dropletX) * 0.13;
    body.dropletY += (target.y - body.dropletY) * 0.13;
    body.leanX += (target.x / distance - body.leanX) * 0.07;
    body.leanY += (target.y / distance - body.leanY) * 0.07;
  }

  function backdrops({ tops, contentTops }: ScrollState) {
    const backdrop = (i: number) => ({
      picture: pictures[i],
      top: contentTops[i],
      height: views[i].height,
    });
    const lowerIndex = tops.findIndex((top) => top > 0 && top < page.height);
    if (lowerIndex > 0) {
      const edge = tops[lowerIndex];
      return { upper: backdrop(lowerIndex - 1), lower: backdrop(lowerIndex), edge };
    }
    const only = backdrop(
      Math.max(
        0,
        tops.findLastIndex((top) => top <= 0),
      ),
    );
    return { upper: only, lower: only, edge: page.height * 2 };
  }

  function update(time: number, scroll: ScrollState) {
    position += (scroll.position - position) * (prefersCalm ? 1 : 0.14);

    const fromIndex = clamp(0, views.length - 1, Math.floor(position + 0.001));
    const toIndex = Math.min(fromIndex + 1, views.length - 1);
    const [from, to] = [views[fromIndex], views[toIndex]];
    const flight = flightEase(clamp(0, 1, position - fromIndex));
    const midAir = Math.sin(flight * Math.PI);

    const [start, end] = [fromIndex, toIndex].map((i) => {
      const pose = restingPose(views[i]);
      // In a chapter taller than the screen, the jelly scrolls away with its word.
      const isTall = views[i].height > page.height + 40;
      return isTall ? { ...pose, y: pose.y + Math.min(0, scroll.contentTops[i]) } : pose;
    });
    const pose: Pose = interpolate(start, end, flight);
    const { radius } = pose;
    const x = pose.x + played.dash * page.width * dashPath.x;
    const y =
      pose.y -
      midAir * page.height * jumpHeight -
      body.hop * radius * hopHeight -
      played.lift * radius * liftHeight -
      played.dash * page.width * dashPath.y;
    currentPose = { x, y, radius };

    noticeLanding({ x, y, radius });
    if (!prefersCalm) moveDroplet(time, { x, y, radius });

    const { upper, lower, edge } = backdrops(scroll);
    if (prefersCalm) {
      const calmFrame = [x, y, flight, upper.top, edge].join();
      if (calmFrame === lastCalmFrame) return;
      lastCalmFrame = calmFrame;
    }

    const now = prefersCalm ? 0 : time;
    const isDisguised = played.disguise > 0.001 && flight < 0.1;
    const spinDirection = end.x >= start.x ? 1 : -1;
    renderer.draw({
      upper,
      lower,
      edge,
      dripLength: dripLength(edge),
      dripWaves: dripWaves(page.width),
      x,
      y,
      radius,
      time: now,
      shapeFrom: shapeNumber(from.chapter.shape),
      shapeTo: shapeNumber(isDisguised ? played.disguiseShape : to.chapter.shape),
      morph: isDisguised ? played.disguise : flight,
      roll: prefersCalm ? 0 : played.spin - flight * 2 * Math.PI * spinDirection,
      squash: body.squash + body.hopSquash + midAir * 0.18,
      ripple: body.ripple,
      grow: body.grow * played.growth,
      density: interpolate(from.mood.jellyDensity, to.mood.jellyDensity, flight),
      lean: [body.leanX, body.leanY],
      tilt: [
        Math.sin(now * 0.6) * 0.3 + body.leanX * 0.3,
        Math.cos(now * 0.5) * 0.16 - body.leanY * 0.25,
      ],
      droplet: [
        body.dropletX,
        body.dropletY,
        prefersCalm ? -3 : dropletRadius * Math.min(1, body.grow),
      ],
      color,
    });
  }

  return {
    appear,
    repaint,
    poke,
    update,
    move: (name: MoveName) => moves[name](),
    restingIn: () => landedOn,
    isAt: (x: number, y: number) =>
      Math.hypot(x - currentPose.x, y - currentPose.y) < currentPose.radius * 1.1,
  };
}

export type JellyActor = ReturnType<typeof createJellyActor>;
