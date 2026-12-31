type Child = Node | string | false | undefined;

/** Small helper to build DOM: element('a', { href: '#top' }, 'Home'). */
export function element<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  props: Partial<HTMLElementTagNameMap[Tag]> = {},
  ...children: Child[]
) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((child) => child !== undefined && child !== false));
  return node;
}
