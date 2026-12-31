/**
 * The syrup edge between two chapters. The page draws it as an SVG and the shader draws it again
 * inside the jelly, so `dripDepth` must stay the same as `dripDepth` in jelly.frag.
 */
export const dripWaves = (pageWidth: number) => Math.max(3, pageWidth / 190);

/** How far the syrup hangs at a point: 0 is none, 1 is the longest drop. */
export function dripDepth(wave: number) {
  const drop = (0.5 + 0.5 * Math.sin(wave * 2 * Math.PI)) ** 2;
  return drop * (0.55 + 0.45 * Math.sin(wave * 2.4 + 0.8));
}

/** An SVG path in a 100 by 1 box. */
export function dripPath(waves: number) {
  const steps = 240;
  let path = 'M0 0';
  for (let i = 0; i <= steps; i++) {
    const along = i / steps;
    path += `L${(along * 100).toFixed(2)} ${dripDepth(along * waves).toFixed(3)}`;
  }
  return `${path}L100 0Z`;
}
