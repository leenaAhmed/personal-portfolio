import gsap from 'gsap';
import { shapeNames, type ShapeName } from '../jelly/shapes';

/** The parts of the jelly that a move can change. Everything rests at 0, except `growth`. */
export const createMoveState = () => ({
  lift: 0,
  spin: 0,
  growth: 1,
  /** A flight across the screen: 1 is gone past the top right, -1 is still below the bottom left. */
  dash: 0,
  /** A shape it tries on for a moment: 0 is its own shape, 1 is fully the other one. */
  disguise: 0,
  disguiseShape: 'blob' as ShapeName,
});

const tallestGrowth = 1.24;

/** What the jelly can do when the visitor plays with it. Chapters pick one by name. */
export function createMoves(state: ReturnType<typeof createMoveState>) {
  let nextDisguise = 0;

  const moves = {
    /** Up slowly, down fast, like a dumbbell. */
    lift() {
      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(state, { lift: 1, duration: 0.4, ease: 'power2.out' })
        .to(state, { lift: 0, duration: 0.6, ease: 'bounce.out' });
    },

    /** A little taller every time. */
    grow() {
      const growth = Math.min(tallestGrowth, state.growth + 0.04);
      gsap.to(state, { growth, duration: 1.2, ease: 'elastic.out(1.2, 0.35)', overwrite: 'auto' });
    },

    /** One full turn. */
    spin() {
      gsap.fromTo(
        state,
        { spin: 0 },
        { spin: 2 * Math.PI, duration: 1.1, ease: 'back.out(1.4)', overwrite: 'auto' },
      );
    },

    /** Tip over like a cup, then settle. */
    sip() {
      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(state, { spin: 0.6, lift: 0.4, duration: 0.45, ease: 'power2.inOut' })
        .to(state, { spin: 0, lift: 0, duration: 1.2, ease: 'elastic.out(1, 0.4)' }, '+=0.25');
    },

    /** Hook the yarn, pull it through. */
    stitch() {
      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(state, { spin: -0.7, lift: -0.2, duration: 0.28, ease: 'power2.inOut' })
        .to(state, { spin: 0.35, lift: 0.5, duration: 0.3, ease: 'power2.out' })
        .to(state, { spin: 0, lift: 0, duration: 1.1, ease: 'elastic.out(1, 0.45)' });
    },

    /** Pull back, fly off the screen, and come back from the other side. */
    shoot() {
      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(state, { dash: -0.07, duration: 0.35, ease: 'power2.out' })
        .to(state, { dash: 1, duration: 0.4, ease: 'power3.in' })
        .fromTo(
          state,
          { dash: -1 },
          { dash: 0, duration: 0.8, ease: 'back.out(1.1)', immediateRender: false },
        );
    },

    /** Try on another shape, then go back. */
    disguise() {
      state.disguiseShape = shapeNames.filter((name) => name !== 'cube')[nextDisguise];
      nextDisguise = (nextDisguise + 1) % (shapeNames.length - 1);
      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .fromTo(state, { disguise: 0 }, { disguise: 1, duration: 0.6, ease: 'back.out(1.6)' })
        .to(state, { disguise: 0, duration: 0.6, ease: 'power2.inOut' }, '+=0.9');
    },
  };

  function reset() {
    gsap.to(state, {
      lift: 0,
      spin: 0,
      growth: 1,
      dash: 0,
      disguise: 0,
      duration: 0.25,
      overwrite: true,
    });
  }

  return { moves, reset };
}

export type MoveName = keyof ReturnType<typeof createMoves>['moves'];
