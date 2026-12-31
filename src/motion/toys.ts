import type { ChapterView } from '../page/renderPage';
import { createInvitations } from './invitations';
import type { JellyActor } from './jellyActor';

/**
 * Lets visitors play: with the chapter's button, or by clicking the jelly itself.
 * The jelly is asked for each time, because it can arrive after the page.
 * Call `placeInvitations` whenever the page has been measured.
 */
export function setUpToys(views: ChapterView[], getJelly: () => JellyActor | null) {
  const timesPlayed = new Map<ChapterView, number>();
  const invitations = createInvitations(views, play);

  function play(view: ChapterView) {
    const { toy } = view.chapter;
    if (!toy || !view.toyScore) return;
    const times = (timesPlayed.get(view) ?? 0) + 1;
    timesPlayed.set(view, times);
    view.toyScore.textContent = toy.score(times);
    getJelly()?.move(toy.move);
    invitations.played(view, times);
  }

  for (const view of views) {
    if (view.toy) view.toy.hidden = false;
    view.toy?.querySelector('button')!.addEventListener('click', () => play(view));
  }

  window.addEventListener('pointerdown', (event) => {
    const clickedControl = event.target instanceof Element && event.target.closest('a, button');
    const jelly = getJelly();
    if (clickedControl || !jelly) return;
    jelly.poke();
    if (jelly.isAt(event.clientX, event.clientY)) play(views[jelly.restingIn()]);
  });

  return { placeInvitations: invitations.place };
}
