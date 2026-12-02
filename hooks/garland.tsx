import type { ClientModule } from 'claude-code'

// Each bulb has a bright and a dim shade; a twinkling bulb swaps between them.
const BULBS: readonly (readonly [string, string])[] = [
  ['#ff6b6b', '#7a2a2a'],
  ['#ffd43b', '#7a6418'],
  ['#69db7c', '#2a6a35'],
  ['#74c0fc', '#2a587a'],
  ['#da77f2', '#5e2f6a'],
]
const WIRE = '#2b8a3e'
const FRAME_MS = 450

type State = { tick: number }

// Cheap deterministic hash, so each bulb has its own rhythm.
const hash = (n: number): number => {
  let x = (n ^ 0x9e3779b9) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0
  return (x ^ (x >>> 16)) >>> 0
}

const Garland: ClientModule<null, State> = (_props, surface) => {
  const { Text } = surface.elements

  if (surface.state === undefined) {
    surface.setState({ tick: 0 })
    surface.every(FRAME_MS, () => {
      if (!surface.isWindowFocused || surface.isMotionReduced) return
      surface.setState({ tick: (surface.state?.tick ?? 0) + 1 })
    })
  }

  const tick = surface.isMotionReduced ? 0 : (surface.state?.tick ?? 0)
  const cells = []
  for (let i = 0; i < surface.columns; i++) {
    if (i % 3 !== 1) {
      cells.push(
        <Text key={String(i)} color={WIRE}>
          ─
        </Text>,
      )
      continue
    }
    const bulb = Math.floor(i / 3)
    const [bright, dim] = BULBS[bulb % BULBS.length] ?? ['#ffd43b', '#7a6418']
    // Each bulb changes on its own beat (every 2 to 5 frames), from its own offset.
    const beat = 2 + (hash(bulb) % 4)
    const isOn = ((Math.floor((tick + hash(bulb * 7)) / beat) + bulb) & 1) === 0
    cells.push(
      <Text key={String(i)} color={isOn ? bright : dim}>
        ●
      </Text>,
    )
  }

  return <Text wrap="clip">{cells}</Text>
}

export default Garland
