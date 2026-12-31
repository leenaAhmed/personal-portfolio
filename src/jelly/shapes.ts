/** Order matters: the position in this list is the shape's number in jelly.frag. */
export const shapeNames = [
  'blob',
  'donut',
  'heart',
  'star',
  'dumbbell',
  'cube',
  'sprout',
  'cup',
  'arrow',
  'yarn',
] as const;

export type ShapeName = (typeof shapeNames)[number];

export const shapeNumber = (name: ShapeName) => shapeNames.indexOf(name);
