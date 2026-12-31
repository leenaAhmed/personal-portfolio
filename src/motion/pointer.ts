export const pointer = { x: 0, y: 0, isOnPage: false };

export function trackPointer() {
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    Object.assign(pointer, { x: event.clientX, y: event.clientY, isOnPage: true });
  });
  document.documentElement.addEventListener('mouseleave', () => {
    pointer.isOnPage = false;
  });
}
