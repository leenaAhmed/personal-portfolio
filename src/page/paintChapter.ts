import { page } from './measurePage';
import type { ChapterView } from './renderPage';

const widestPicture = 1600;

/** A picture of the chapter's ground and word, for the jelly to bend. */
export function paintChapter(view: ChapterView) {
  const scale = Math.min(1, widestPicture / page.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(page.width * scale);
  canvas.height = Math.round(view.height * scale);

  const context = canvas.getContext('2d')!;
  context.scale(scale, scale);
  context.fillStyle = view.mood.ground;
  context.fillRect(0, 0, page.width, view.height);

  context.fillStyle = view.mood.word;
  context.font = `400 ${view.wordSize}px Chango`;
  const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } =
    context.measureText('H');
  const baseline = view.wordMiddle + (ascent - descent) / 2;
  view.letters.forEach((letter, i) => {
    context.fillText(letter.textContent!, view.letterLefts[i], baseline);
  });
  return canvas;
}
