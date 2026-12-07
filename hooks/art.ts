// The banner's picture: Claude in a Santa hat, sitting on a cushion and looking up at a
// Christmas tree, as pixel art drawn into one small image. The frames twinkle the tree's lights
// and give Claude a calm idle loop: a foot tap, a glance up at the star, and a blink.

// '.' is transparent; digits 1-5 on the tree are light bulbs, colored per frame.
// Claude faces right, towards the tree, sitting on a cushion with the legs stretched out in front.
// Claude is drawn smaller than the tree and stands on the same floor, so the top rows are empty.
const MASCOT = [
  '.............',
  '.............',
  '.............',
  '...DRRR......',
  '.WDRRRRRR....',
  'WW.RRRRRRR...',
  '.WWWWWWWWW...',
  '..OOOOOOOO...',
  '..OOOOEOEO...',
  '..OOOOEOEO...',
  '.OOOOOOOOOO..',
  '..OOOOOOOOQQ.',
  '..OOOOOOOOOOO',
  '.KKKKKKKKKK..',
  'KKKKKKKKKKKK.',
  '.CCCCCCCCCC..',
] as const

const EYE_ROW = 8 // the top of the eyes; they are two pixels tall
const EYE_COLUMNS = [6, 8] // towards the tree
const FOOT = { row: 12, column: 12 } // the tip of the near foot, which taps now and then

const TREE = [
  '......Y......',
  '.....YYY.....',
  '......T......',
  '.....TTT.....',
  '....T1TTT....',
  '.....TTT.....',
  '....TTT2T....',
  '...T3TTTTT...',
  '....TTTTT....',
  '...TTTT4TT...',
  '..T5TTTTTT2..',
  '.TTTTTT3TTTT.',
  'TT4TTTTTTT1TT',
  '.....BBB.....',
  '.....BBB.....',
  '....PPPPP....',
] as const

const GAP = 2
const COLORS: Record<string, number> = {
  R: 0xe03131, // hat red
  D: 0xa61e1e, // shaded red
  W: 0xf8f9fa, // fur
  G: 0xced4da, // shaded fur
  O: 0xd97757, // Claude orange
  Q: 0xb35a3d, // the far leg, in shade
  E: 0x1f1410, // eyes
  K: 0xc92a2a, // cushion
  C: 0x8f1d1d, // the cushion's shaded underside
  Y: 0xffd43b, // star
  T: 0x2f9e44, // tree
  B: 0x8a5a2b, // trunk
  P: 0xc92a2a, // pot
}
const BULBS = [0xff6b6b, 0xffd43b, 0x74c0fc, 0xda77f2, 0xffffff]
const BULB_OFF = 0x1b5e2a

export const ART_WIDTH = MASCOT[0].length + GAP + TREE[0].length // 28
export const ART_HEIGHT = MASCOT.length // 16
// 16 frames at the twinkle rate: a foot tap, a look up at the star in the middle of the loop,
// and one blink.
export const FRAMES = 16

// Each art pixel becomes SCALE x SCALE image pixels, so the terminal's scaling stays crisp.
const SCALE = 6

function color(c: string, frame: number): number | null {
  if (c === '.') return null
  const slot = Number(c)
  if (slot >= 1 && slot <= 5) {
    // Each bulb has its own rhythm: off one frame in four, and a new color each frame.
    if ((slot * 3 + frame) % 4 === 0) return BULB_OFF
    return BULBS[(slot + frame) % BULBS.length] ?? 0xffffff
  }
  if (c === 'Y' && frame % 2 === 1) return 0xfff3bf // the star glints
  return COLORS[c] ?? null
}

// Claude for one frame of the idle loop. Only small parts move, so the figure stays put.
function mascot(frame: number): string[] {
  const rows = MASCOT.map(row => row.replaceAll('E', 'O').split(''))
  const set = (row: number, column: number, c: string) => {
    const r = rows[row]
    if (r) r[column] = c
  }
  const lookUp = frame >= 6 && frame < 12
  const blink = frame === 14
  const top = lookUp ? EYE_ROW - 1 : EYE_ROW
  for (const column of EYE_COLUMNS) {
    if (!blink) set(top, column, 'E')
    set(top + 1, column, 'E')
  }
  // A little foot tap: the toes lift for a moment.
  if (frame === 2 || frame === 3) {
    set(FOOT.row, FOOT.column, '.')
    set(FOOT.row - 1, FOOT.column, 'O')
  }
  return rows.map(r => r.join(''))
}

const MASCOTS = Array.from({ length: FRAMES }, (_, n) => mascot(n))

function pixelAt(x: number, y: number, frame: number): number | null {
  const mascotWidth = MASCOT[0].length
  if (x < mascotWidth) return color(MASCOTS[frame]?.[y]?.[x] ?? '.', frame)
  const tx = x - mascotWidth - GAP
  if (tx < 0) return null
  return color(TREE[y]?.[tx] ?? '.', frame)
}

// One frame as an RGBA image source, base64.
export function frame(n: number): { rgba: string; width: number; height: number } {
  const width = ART_WIDTH * SCALE
  const height = ART_HEIGHT * SCALE
  const bytes = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const c = pixelAt(Math.floor(x / SCALE), Math.floor(y / SCALE), n)
      if (c === null) continue
      const i = (y * width + x) * 4
      bytes[i] = (c >> 16) & 0xff
      bytes[i + 1] = (c >> 8) & 0xff
      bytes[i + 2] = c & 0xff
      bytes[i + 3] = 0xff
    }
  }
  return { rgba: base64(bytes), width, height }
}

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

// Standard padded base64, without relying on Uint8Array.toBase64 being there.
function base64(bytes: Uint8Array): string {
  const out: string[] = []
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i] ?? 0
    const b = bytes[i + 1] ?? 0
    const c = bytes[i + 2] ?? 0
    const n = (a << 16) | (b << 8) | c
    out.push(
      ABC.charAt((n >> 18) & 63),
      ABC.charAt((n >> 12) & 63),
      i + 1 < bytes.length ? ABC.charAt((n >> 6) & 63) : '=',
      i + 2 < bytes.length ? ABC.charAt(n & 63) : '=',
    )
  }
  return out.join('')
}
