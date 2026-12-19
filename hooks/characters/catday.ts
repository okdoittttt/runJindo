import { put } from '../sprite.js'
import type { Character, Px } from '../sprite.js'

// Catday, a gray tabby cat with a white chest and paws. Unlike the Jindo it is a
// flip-book: the 16 frames of one stride drawn in assets/catday/demo.gif, and the
// pose in assets/catday/sit.png. Each frame is 12 rows of 24 cells: a letter names a
// color below, '.' is empty.

const COLORS: Readonly<Record<string, string>> = {
  G: '#79726d', // gray fur
  D: '#464141', // dark stripes
  L: '#928982', // light gray
  W: '#f4f1ea', // white fur
  C: '#dcd8cc', // cream shading
  S: '#b9b5ab', // shade
  E: '#d99392', // inner ear
  Y: '#b7d34e', // eye
  K: '#19191a', // pupil
  N: '#ff8496', // nose
}

const paint = (g: Px[], rows: readonly string[]) => {
  for (const [y, row] of rows.entries())
    for (const [x, ch] of [...row].entries()) {
      const c = COLORS[ch]
      if (c) put(g, x, y, c)
    }
}

// Between turns: lying down, the tail wrapped along the ground.
const SIT: readonly string[] = [
  '........................',
  '...............G...G....',
  '...............GEDDG....',
  '...............GDGGDG...',
  '...............LGDGWW...',
  '.............GDGGGYKWN..',
  '...........GDGGDLGWWWC..',
  '.....DDGLGLGGDGGWWWW....',
  '....DG...GDLGDGGWWW.....',
  '...DG....GGDGDGWCWW.....',
  '...GD.....GLGLCCSWW.....',
  '....GGDDGGDCCCCCSWWW....',
]

// The run: frame i is the stride at phase i / 16.
const RUN: readonly (readonly string[])[] = [
  [
    '........................',
    '................G...G...',
    '.GGG............GEDDG...',
    'DDGGDG..........GDGGDG..',
    'DD.DDGGDLGDGGLDGLGDGWW..',
    '.....GGGGDGDGGDGGGGYKWN.',
    '.......GCCGDGDGWWLGWWWC.',
    '........CCWWWWWWWWWWW...',
    '.......WWWC....WWWW.....',
    '....WWWWCC......SSWW....',
    '.....WW.........SS.WW...',
    '.................CC.WW..',
  ],
  [
    '........................',
    '................G...G...',
    '.GGG............GEDDG...',
    'DDGGDG..........GDGGDG..',
    'DD.DDGG.LGDGGLDGLGDGWW..',
    '.....GGGGDGDGGDGGGGYKWN.',
    '......DGCCGDGDGWWLGWWWC.',
    '........CCWWWWWWWWWWW...',
    '.....WWWWWC....WWW......',
    '......WW.CC....SSWW.....',
    '................SSWW....',
    '................CC.WW...',
  ],
  [
    '................G...G...',
    '.GGG............GEDDG...',
    'DDGGD...........GDGGDG..',
    'DD.DDGG.LGDGGLDGLGDGWW..',
    '....GGGGGDGDGGDGGGGYKWN.',
    '......DGCCGDGDGWWLGWWWC.',
    '.......GCCWWWWWWWWWWW...',
    '........WWWS..SWW.......',
    '......WWWSS...SSWW......',
    '.......WW.CC..SSWW......',
    '...............SSWW.....',
    '...............CC.WW....',
  ],
  [
    '................G...G...',
    '................GEDDG...',
    'DDGGD...........GDGGDG..',
    'DDGGDG..LGDGGLDGLGDGWW..',
    '....GGGGGDGDGGDGGGGYKWN.',
    '.....GGGCCGDGDGWWLGWWWC.',
    '.......GCCWWWWWWWWWWW...',
    '........WWWS.SSWW.......',
    '.......WW.SS.SS.WW......',
    '........WW.CC.SSWW......',
    '..............SSWW......',
    '..............CC.WW.....',
  ],
  [
    '................G...G...',
    '................GEDDG...',
    'DDGG............GDGGDG..',
    'DDGGDG..LGDGGLDGLGDGWW..',
    '...DDGGGGDGDGGDGGGGYKWN.',
    '.....GGGCCGDGDGWWLGWWWC.',
    '.......GCCWWWWWWWWWWW...',
    '.........WWSSSSWW.......',
    '........WW.SSSSWW.......',
    '.........WW.SSS.WW......',
    '............CCC.WW......',
    '................WW......',
  ],
  [
    '........................',
    '................G...G...',
    '................GEDDG...',
    'DDGG............GDGGDG..',
    'DDGGDG..LGDGGLDGLGDGWW..',
    '...DDGGGGDGDGGDGGGGYKWN.',
    '.....GGGCCGDGDGWWLGWWWC.',
    '.......GGCCWWWWWWWWWW...',
    '.........WWWSSWWW.......',
    '..........WWS.WW........',
    '............SS.WW.......',
    '............CC.WW.......',
  ],
  [
    '........................',
    '................G...G...',
    '................GEDDG...',
    '................GDGGDG..',
    'DDGGD...LGDGGLDGLGDGWW..',
    'DDGGDGGGGDGDGGDGGGGYKWN.',
    '....GGGGCCGDGDGWWLGWWWC.',
    '.......GGCCWWWWWWWWWW...',
    '.........WWW.WWWW.......',
    '..........SWWWWCC.......',
    '..........SS..WW........',
    '...........CC.WW........',
  ],
  [
    '........................',
    '........................',
    '................G...G...',
    '................GEDDG...',
    '................GDGGDG..',
    'DDGGD...LGDGGLDGLGDGWW..',
    'DDGGDGGGGDGDGGDGGGGYKWN.',
    '....GGGGCCGDGDGWWLGWWWC.',
    '........GCCCWWWWWWWWW...',
    '.........WCWWWWWWC......',
    '.........SS.WWW.........',
    '..........CC............',
  ],
  [
    '........................',
    '........................',
    '................G...G...',
    '................GEDDG...',
    '................GDGGDG..',
    'DDGGDG..LGDGGLDGLGDGWW..',
    'DDGGDGGGGDGDGGDGGGGYKWN.',
    '.....GGGCCGDGDWWWLGWWWC.',
    '........GCCCWWWWWWWWW...',
    '.........WCWW.WWW.......',
    '........SS.WW...........',
    '.........CC.WW..........',
  ],
  [
    '........................',
    '........................',
    '................G...G...',
    '................GEDDG...',
    '................GDGGDG..',
    'DDGGDGGDLGDGGLDGLGDGWW..',
    'DDGGDGGGGDGDGGDGGGGYKWN.',
    '.......GCCGDGDGWWLGWWWC.',
    '........GCCWWWWWWWWWW...',
    '........SWWW...WW.......',
    '.......SS.WW............',
    '........CC.WW...........',
  ],
  [
    '........................',
    '................G...G...',
    '................GEDDG...',
    '..GG............GDGGDG..',
    'DDGGDGGDLGDGGLDGLGDGWW..',
    'DDGDDGGGGDGDGGDGGGGYKWN.',
    '.......GCCGDGDGWWLGWWWC.',
    '........GCCWWWWWWWWWW...',
    '........SWWW...WW..SCC..',
    '......SSSWW.....WW......',
    '......SS..WW............',
    '.......CC.WW............',
  ],
  [
    '........................',
    '................G...G...',
    '................GEDDG...',
    '..GGDG..........GDGGDG..',
    'DDGGDGGDLGDGGLDGLGDGWW..',
    'DDG..GGGGDGDGGDGGGGYKWN.',
    '.......GCCGDGDGWWLGWWWC.',
    '........CCWWWWWWWWWWW...',
    '.......SSWW....WWWWS....',
    '.....SSSWW.........SSCC.',
    '......SSWW..............',
    '......CC.WW.............',
  ],
  [
    '........................',
    '................G...G...',
    '................GEDDG...',
    '.GGGDGG.........GDGGDG..',
    'DDGGDGGDLGDGGLDGLGDGWW..',
    'DD....DGGDGDGGDGGGGYKWN.',
    '.......GCCGDGDGWWLGWWWC.',
    '........CCWWWWWWWWWWW...',
    '.......SSWW....WWWWW....',
    '....SSSWWW........SSSS..',
    '....SS..WW...........CC.',
    '.....CC.WW..............',
  ],
  [
    '........................',
    '................G...G...',
    '..GG............GEDDG...',
    'DDGGDGG.........GDGGDG..',
    'DDGDDGGDLGDGGLDGLGDGWW..',
    '......DGGDGDGGDGGGGYKWN.',
    '.......GCCGDGDGWWLGWWWC.',
    '........CCWWWWWWWWWWW...',
    '.......SWWW....WWSSWWW..',
    '....SSWWW.........SS....',
    '.....CWW...........SS...',
    '.......WW...........CC..',
  ],
  [
    '........................',
    '................G...G...',
    '..GGD...........GEDDG...',
    'DDGGDGG.........GDGGDG..',
    'DDG.GGGDLGDGGLDGLGDGWW..',
    '......DGGDGDGGDGGGGYKWN.',
    '.......GCCGDGDGWWLGWWWC.',
    '........CCWWWWWWWWWWW...',
    '.....SSWWWC....WWWWW....',
    '.....WWW.........SSWWWW.',
    '......WW..........SS....',
    '......WW...........CC...',
  ],
  [
    '........................',
    '................G...G...',
    '.GGGD...........GEDDG...',
    'DDGGDGG.........GDGGDG..',
    'DD..GGGDLGDGGLDGLGDGWW..',
    '......DGGDGDGGDGGGGYKWN.',
    '.......GCCGDGDGWWLGWWWC.',
    '........CCWWWWWWWWWWW...',
    '......SWWWC....WWWW.....',
    '....WWWWC.......SSWWWW..',
    '....WW...........SS..WW.',
    '.....WW...........CC....',
  ],
]

export const catday: Character = {
  run: (g, phase) => {
    const frame = RUN[Math.min(RUN.length - 1, Math.floor(phase * RUN.length))]
    if (frame) paint(g, frame)
  },
  sit: g => paint(g, SIT),
}
