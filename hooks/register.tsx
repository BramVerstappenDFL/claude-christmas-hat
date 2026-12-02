import type { Register } from 'claude-code'

import { ART_HEIGHT, ART_WIDTH, FRAMES, frame } from './art'

const GOLD = '#f2c94c'
const GREEN = '#40c057'
const WIRE = '#2b8a3e'
const BULBS = ['#ff6b6b', '#ffd43b', '#69db7c', '#74c0fc', '#da77f2']
const SNOW = '#868e96'

// The picture is 2 rows tall; its width in columns keeps the pixels square
// (a terminal cell is about half as wide as it is tall).
const ICON_ROWS = 2
const ICON_COLUMNS = Math.round((ART_WIDTH / ART_HEIGHT) * ICON_ROWS * 2) // 7
const GAP = 2
const TWINKLE_MS = 500

// Longest first: the banner uses the first that fits the room it has.
const TITLES = ['Claude is wearing the hat this month', 'Merry December', '']

function countdowns(day: number): string[] {
  if (day < 24) {
    const left = 25 - day
    return [`${left} ${left === 1 ? 'day' : 'days'} until Christmas`, `${left}d to Christmas`, `${left}d`]
  }
  if (day === 24) return ['Christmas Eve!', 'Xmas Eve', '']
  if (day <= 26) return ['Merry Christmas!', 'Merry Xmas', '']
  return ['Happy holidays, see you in the new year', 'Happy holidays', '']
}

const fit = (options: string[], room: number): string => options.find(s => s.length <= room) ?? ''

// Light snow, the same pattern every time so it doesn't jitter.
const snow = (n: number): string =>
  Array.from({ length: Math.max(0, n) }, (_, i) =>
    (i * 7 + 3) % 11 === 0 ? '*' : (i * 5 + 1) % 13 === 0 ? '·' : ' ',
  ).join('')

export const register: Register = on => {
  // The frames are built once; the band where the picture is mounted, once drawn.
  const frames = Array.from({ length: FRAMES }, (_, n) => frame(n))
  let mountedIn: string | null = null
  let tick = 0

  on('session.start', ($, e, next) => {
    // Twinkles the tree by swapping the mounted picture to its next frame.
    $.clock.every(TWINKLE_MS, () => {
      if (mountedIn === null) return
      tick = (tick + 1) % FRAMES
      const source = frames[tick]
      if (!source) return
      $.ui
        .blit({ requestId: mountedIn, key: 'xmas-art', source })
        .then(r => {
          // Not mounted any more (collapsed, another month, a survey): wait for a redraw.
          if ('deny' in r) mountedIn = null
        })
        .catch(() => {
          mountedIn = null
        })
    })
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)

    const now = new Date(await $.clock.now())
    // getMonth() is zero-based: 11 is December.
    if (now.getMonth() !== 11) return next(e)

    const width = e.props.bodyColumns
    let icon = null
    let iconWidth = 0

    // The picture needs the terminal's Image (kitty graphics); other surfaces show text only.
    if (e.surface === 'terminal') {
      const { Image } = $.ui.resolve(e)
      icon = (
        <Image
          key="xmas-art"
          source={frames[tick] ?? frame(0)}
          columns={ICON_COLUMNS}
          rows={ICON_ROWS}
          alt="🎅🎄"
        />
      )
      iconWidth = ICON_COLUMNS + GAP
      mountedIn = e.requestId
    }

    const { Box, Text } = $.ui.resolve(e)
    const Client = e.surface === 'terminal' || e.surface === 'desktop' ? $.ui.resolve(e).Client : undefined

    const room = width - iconWidth
    if (room < 4) return icon ? <Box width={width}>{icon}</Box> : next(e)

    // The second row: title and countdown side by side, the longest pair that fits.
    const counts = countdowns(now.getDate())
    let title = ''
    let sub = fit(counts, room)
    pick: for (const t of TITLES.filter(Boolean)) {
      for (const c of counts.filter(Boolean)) {
        if (t.length + 3 + c.length <= room) {
          title = t
          sub = c
          break pick
        }
      }
    }
    const textLength = title ? title.length + 3 + sub.length : sub.length

    const stillLights = Array.from({ length: room }, (_, i) =>
      i % 3 === 1 ? (
        <Text key={String(i)} color={BULBS[Math.floor(i / 3) % BULBS.length] ?? GOLD}>
          ●
        </Text>
      ) : (
        <Text key={String(i)} color={WIRE}>
          ─
        </Text>
      ),
    )

    return (
      <Box flexDirection="row" width={width}>
        {icon ? (
          <Box marginRight={GAP} flexShrink={0}>
            {icon}
          </Box>
        ) : null}
        <Box flexDirection="column" width={room}>
          {Client ? (
            // Twinkling garland across the whole row, animated on the surface itself.
            // A fixed size, so the surface never has to measure it again.
            <Client key="lights" module="./garland.tsx" props={null} width={room} height={1} />
          ) : (
            <Text wrap="clip">{stillLights}</Text>
          )}
          <Text wrap="clip">
            {title ? (
              <Text color={GOLD} bold>
                {title}
              </Text>
            ) : null}
            {title ? <Text color={SNOW}>{' · '}</Text> : null}
            <Text color={GREEN}>{sub}</Text>
            <Text color={SNOW}>{snow(room - textLength)}</Text>
          </Text>
        </Box>
      </Box>
    )
  })
}
