# Lina's portfolio

The dot on the i in "Lina" leaves my name, tries a few lives, and comes back as a heart.
Each chapter of that story is a part of my work.

## Run it

```
npm install
npm run dev      # work on it
npm run build    # check types and build to dist/
npm run format   # tidy the code
```

Built with TypeScript, Vite, GSAP and WebGL.

## Change it

| To change                                          | Open                             |
| -------------------------------------------------- | -------------------------------- |
| Text, links, jobs, projects, the order of chapters | `src/story/chapters.ts`          |
| Colours, and which colours go together             | `src/story/palette.ts`           |
| How the jelly moves, jumps and hops                | `src/motion/jellyActor.ts`       |
| The small games: what the jelly does when you play | `src/motion/jellyMoves.ts`       |
| How words and titles enter and leave               | `src/motion/chapterEntrances.ts` |
| The speech bubbles: “Wanna lift?”                  | `src/motion/invitations.ts`      |
| How the jobs take turns                            | `src/motion/jobsOneByOne.ts`     |
| Layout and text styles                             | `src/styles/`                    |

**To add a chapter**, add an object to `chapters` with a `word`, a `shape` and a `mood`. The page, the colours and the jelly follow.

**To add a shape**, write its function in `src/jelly/jelly.frag`, add it to `shape()` there, and add its name at the same place in `src/jelly/shapes.ts`.

## How it works

The words are normal HTML. The jelly is drawn above them on a transparent canvas.

1. `page/` builds the HTML from the story, measures it, and paints a picture of each chapter.
2. `motion/` reads the scroll and the pointer, and decides where the jelly is and what shape it has.
3. `jelly/` draws it. The shader bends the painted pictures, so the letters look like they are behind real jelly.

Two things to know:

- The syrup edge is calculated in both `jelly/drip.ts` and `jelly/jelly.frag`. Change them together.
- Visitors who ask for less motion get the same page without the animations. Slow machines get a lower resolution jelly.
