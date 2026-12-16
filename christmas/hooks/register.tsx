import type { EngineInterface, Register } from 'claude-code'

// 再描画は 1 秒に 10 回までのため、これより短くしても動きは滑らかにならない
const TICK_MS = 100
const FLAKE_COUNT = 80

// 小さい粒はゆっくり、大きい粒は速く落として奥行きを出す
const KINDS = [
  { glyph: '·', speed: 0.25 },
  { glyph: '*', speed: 0.5 },
]

// 位置は画面の大きさに対する割合で持つ。画面サイズが変わっても粒が散らばったままになるため
const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, i) => ({
  x: Math.random(),
  y: Math.random(),
  ...KINDS[i % KINDS.length]!,
}))

const TREE = [
  '      ★',
  '     ▲▲▲',
  '    ▲▲●▲▲',
  '   ▲●▲▲▲●▲',
  '    ▲▲▲●▲',
  '   ▲●▲▲▲▲▲',
  '  ▲▲▲▲●▲▲▲▲',
  ' ▲●▲▲▲▲▲▲●▲▲',
  '      █',
]
// 飾りの色を約 1 秒ごとに入れ替えて、電球が瞬いているように見せる
const TWINKLE_FRAMES = 10
const COLORS: Record<string, string> = { '★': 'yellow', '▲': 'green', '█': '#8b5a2b' }

const colorOf = (glyph: string) =>
  glyph === '●' ? (Math.floor(frame / TWINKLE_FRAMES) % 2 === 0 ? 'red' : 'yellow') : COLORS[glyph]

// 起動時のロゴのキャラの代わりに描く雪だるまのドット絵 (横 15 ドット × 縦 16 ドット)。1 文字が 1 ドットで、文字は SNOWMAN_COLORS の色を表す。'.' は透明
// キャラは Anthropic のものなので、帽子をかぶせるなど手を加えて描くことはせず、ロゴごと自作の絵に差し替える
const SNOWMAN = [
  '.......W.......',
  '......RRR......',
  '.....RRRRR.....',
  '....WWWWWWW....',
  '....SSSSSSS....',
  '....SKSSSKS....',
  '....SSSOOOS....',
  '.....SSSSS.....',
  'C..RRRRRRRRR..C',
  '.C.SRRSSSSSS.C.',
  '..CSRRSKSSSSC..',
  '..SSSSSSSSSSS..',
  '..SSSSSKSSSSS..',
  '..SSSSSSSSSSS..',
  '...SSSSSSSSS...',
  '....SSSSSSS....',
]
const SNOWMAN_COLORS: Record<string, string> = {
  W: '#ffffff', // ぼんぼり、帽子のふち
  R: '#dc1e1e', // 帽子とマフラー
  S: '#dfe6f0', // 雪。帽子のふちと見分けられるよう、少し青くする
  K: '#000000', // 目とボタン
  O: '#ff8c00', // にんじんの鼻
  C: '#8b5a2b', // 枝の腕
}
// 雪だるまと文字の間隔
const SNOWMAN_TEXT_GAP = 2
// ロゴの右に置くツリーと、ロゴとの間隔
const WELCOME_TREE_GAP = 4

// サンタとそりのドット絵 (横 18 ドット × 縦 8 ドット)。大きい版は art/sleigh-large.txt に残してある。
// 1 文字が 1 ドットで、文字は SLEIGH_COLORS の色を表す。'.' は透明
// 脚のある行だけをコマごとに差し替えて、トナカイが駆けているように見せる
const SLEIGH_TOP = [
  '...W..........A.A.',
  '..RR...........AA.',
  '.WWWW.........BBBN',
  '.SKSS.GGGGGGGBBBB.',
  '.WWWW.D...BBBBBB..',
  'DDDDDDD...BBBBBB..',
]
const SLEIGH_LEGS = [
  // 脚をそろえて立つ
  [
    '.DDDDD.....B..B...',
    'GGGGGGG....B..B...',
  ],
  // 前脚を前へ、後ろ脚を後ろへ伸ばす
  [
    '.DDDDD....B....B..',
    'GGGGGGG..B......B.',
  ],
]
const SLEIGH_BOTTOM: string[] = []
const SLEIGH_FRAMES = SLEIGH_LEGS.map(legs => [...SLEIGH_TOP, ...legs, ...SLEIGH_BOTTOM])
const SLEIGH_COLORS: Record<string, string> = {
  A: '#c8a064', // 角
  B: '#8b5a2b', // トナカイの体
  N: '#ff0000', // 鼻
  G: '#ffc800', // 手綱とランナー
  R: '#dc1e1e', // サンタの服と帽子
  D: '#a01414', // そり
  W: '#ffffff', // ぼんぼり、帽子のふち、ひげ
  S: '#ffcdaa', // 顔
  K: '#000000', // 目
}
// 1 コマで進む列数。10 コマで 1 秒なので、1 秒に 20 列進む
const SLEIGH_SPEED = 2
// 脚を何コマごとに入れ替えるか。毎コマだと速すぎて脚が見えないため
const SLEIGH_LEG_FRAMES = 2

// スピナーの単語は Claude Code がきらめかせて描くので、文言を差し替えるだけでキラキラする
const SPINNER_WORD = "🔔 Merry X'mas!! 🔔"
// プロンプトに添えて Claude にだけ読ませる指示
const SANTA_VOICE = 'サンタさんのような口調で回答してください'

const GIFT_LINE = '🎁'
const SNOWMAN_LINE = '⛄'
// 絵文字は 1 つで 2 列を取る
const LINE_WIDTH = 2
// ラインは、絵文字を十分な数だけ並べてから、はみ出た分を切って作る。行の幅を自前で測ると、描かれる場所ごとの余白まで真似る必要があるため
const LINE_MAX_COLUMNS = 400
// christmas mod を外したときや、書き出した会話では、この文字がそのまま見える
const GIFT_LINE_FALLBACK = GIFT_LINE.repeat(10)
const SNOWMAN_LINE_FALLBACK = SNOWMAN_LINE.repeat(10)

type Cell = { glyph: string; color?: string; backgroundColor?: string }

// 上下 2 ドットを 1 マスにまとめる。上を文字色の ▀、下を背景色で塗ると、1 マスで 2 色を出せる
const cellOf = (colors: Record<string, string>, top: string, bottom: string): Cell => {
  const upper = colors[top]
  const lower = colors[bottom]
  if (upper && lower) return { glyph: '▀', color: upper, backgroundColor: lower }
  if (upper) return { glyph: '▀', color: upper }
  if (lower) return { glyph: '▄', color: lower }
  return { glyph: ' ' }
}

// 行頭の空白は描画側で詰められることがあるため、行頭の透明なマスは数だけ数えて余白で付ける
const linesOf = (dots: string[], colors: Record<string, string>) =>
  Array.from({ length: Math.ceil(dots.length / 2) }, (_, i) => {
    const top = dots[i * 2] ?? ''
    const bottom = dots[i * 2 + 1] ?? ''
    const cells = [...top].map((dot, x) => cellOf(colors, dot, bottom[x] ?? '.'))
    const lead = cells.findIndex(cell => cell.glyph !== ' ')
    return { lead, cells: cells.slice(lead) }
  })
const SLEIGH_FRAME_LINES = SLEIGH_FRAMES.map(dots => linesOf(dots, SLEIGH_COLORS))
const SNOWMAN_LINES = linesOf(SNOWMAN, SNOWMAN_COLORS)
const SLEIGH_HEIGHT = Math.ceil((SLEIGH_FRAMES[0]?.length ?? 0) / 2)
const SLEIGH_WIDTH = Math.max(...SLEIGH_TOP.map(row => row.length))

// リロードのたびに 0 から数え直すが、アニメーションのコマ番号なので困らない
let frame = 0
// /santa でそりが走り出したときのコマ番号。走っていないときは undefined
let sleighStartFrame: number | undefined
// そりが走れる幅。描くときにしか分からないため、最後に描いたときの値を覚えておき、走り終えたかの判定に使う
let sleighTrackColumns = 200

// Claude に読ませる必要はないので、Claude が読まないお知らせの行 (system) として足す。名前を付けると、行の描き方を ui.render で決められる
// プロンプトのあとと返答のあとでラインの絵文字を変えるため、行の名前を分けて、描くときに見分ける。行の名前は呼び出しに直接書く決まりなので、関数も分けている
// ラインが引けなくても会話は続けられるので、どちらも失敗は無視する
const separatePromptWithGifts = ($: EngineInterface) =>
  $.session
    .append({ message: { type: 'system', content: [{ type: 'text', text: GIFT_LINE_FALLBACK }], name: 'christmas.gifts' } })
    .catch(() => undefined)

const separateReplyWithSnowmen = ($: EngineInterface) =>
  $.session
    .append({ message: { type: 'system', content: [{ type: 'text', text: SNOWMAN_LINE_FALLBACK }], name: 'christmas.snowmen' } })
    .catch(() => undefined)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // 作業中でも待たずに走らせたいので immediate にする
    await $.command.register({ name: 'santa', description: 'サンタのそりを画面の真ん中に走らせる', immediate: true })
    $.clock.every(TICK_MS, () => {
      frame += 1
      if (sleighStartFrame !== undefined && (frame - sleighStartFrame) * SLEIGH_SPEED > sleighTrackColumns + SLEIGH_WIDTH) {
        sleighStartFrame = undefined
      }
      $.ui.invalidate('ui.render')
    })
    return next(e)
  })

  // 走っている途中にもう一度呼ばれたら、左端から走り直す
  on('command.run', { command: 'santa' }, () => {
    sleighStartFrame = frame
    // 返事の文字は出さない。そりが走ること自体が返事になるため
    return {}
  })

  // サブエージェントの返答のたびに引くと、メインの会話にラインが何本も並ぶため、メインのターンの終わりだけに引く
  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId === undefined) await separateReplyWithSnowmen($)
    return result
  })

  // 記録が済んでから足さないと、ラインがプロンプトより先に並ぶ。通知や他のセッションからの行で引くと、自分のプロンプトとの区切りが見分けられなくなる
  on('session.append', async ($, e, next) => {
    const stored = await next(e)
    // 待つと、ラインの記録が済むまでプロンプトの記録の流れを止めてしまうため、待たずに足す
    if (e.door === 'prompt' && e.origin.kind === 'composer' && e.agentId === undefined) void separatePromptWithGifts($)
    return stored
  })

  on('ui.render', { component: 'Underlay' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const { columns, rows } = e.props

    return (
      <Box>
        {FLAKES.map(flake => (
          <Box
            position="absolute"
            left={Math.floor(flake.x * columns)}
            top={Math.floor(flake.y * rows + frame * flake.speed) % rows}
          >
            <Text color="white">{flake.glyph}</Text>
          </Box>
        ))}
      </Box>
    )
  })

  // next(e) を呼ばないと、キャラを含むロゴは描かれない。ロゴの文字は props から自分で描き直す
  on('ui.render', { component: 'Welcome' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const { version, model, plan, cwd } = e.props
    // 起動直後はモデルがまだ空で、フォルダは隠されると空になるため、空のものは区切りや行ごと外す
    const subLines = [[model, plan].filter(Boolean).join(' · '), cwd].filter(Boolean)

    // 雪だるまと文字のかたまりとツリーを下端でそろえて横に並べる
    return (
      <Box flexDirection="row" alignItems="flex-end">
        <Box flexDirection="column">
          {SNOWMAN_LINES.map(({ lead, cells }) => (
            // 行頭の空白は描画側で詰められることがあるため、字下げは余白で付ける
            <Box marginLeft={Math.max(0, lead)}>
              <Text>
                {cells.map(({ glyph, color, backgroundColor }) => (
                  <Text color={color} backgroundColor={backgroundColor}>
                    {glyph}
                  </Text>
                ))}
              </Text>
            </Box>
          ))}
        </Box>
        <Box flexDirection="column" marginLeft={SNOWMAN_TEXT_GAP}>
          <Text>
            <Text bold>Claude Code</Text>
            <Text dimColor> v{version}</Text>
          </Text>
          {subLines.map(line => (
            <Text dimColor>{line}</Text>
          ))}
        </Box>
        <Box flexDirection="column" marginLeft={WELCOME_TREE_GAP}>
          {TREE.map(line => (
            <Box marginLeft={line.length - line.trimStart().length}>
              <Text>
                {[...line.trimStart()].map(glyph => (
                  <Text color={colorOf(glyph)}>{glyph}</Text>
                ))}
              </Text>
            </Box>
          ))}
        </Box>
      </Box>
    )
  })

  // 会話の上に重ねて描けるのは、プロンプトの右の枠から浮かせた Box だけなので、ここに描く
  on('ui.render', { component: 'BesidePrompt' }, ($, e, next) => {
    if (sleighStartFrame === undefined) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    const { floatRows, floatColumns } = e.props
    sleighTrackColumns = floatColumns

    const elapsed = frame - sleighStartFrame
    // 左の画面外から出てきて、右の画面外へ抜ける。right は右端から左へ数えるので、減らすほど右へ進む
    const right = floatColumns - elapsed * SLEIGH_SPEED
    // 会話の見えている範囲の上下の真ん中を走らせる
    const bottom = Math.max(0, Math.floor((floatRows - SLEIGH_HEIGHT) / 2))
    const lines = SLEIGH_FRAME_LINES[Math.floor(elapsed / SLEIGH_LEG_FRAMES) % SLEIGH_FRAME_LINES.length] ?? []

    return (
      <Box>
        <Box position="absolute" anchor="above" bottom={bottom} right={right} width={SLEIGH_WIDTH} flexDirection="column">
          {lines.map(({ lead, cells }) => (
            <Box marginLeft={Math.max(0, lead)}>
              <Text>
                {cells.map(({ glyph, color, backgroundColor }) => (
                  <Text color={color} backgroundColor={backgroundColor}>
                    {glyph}
                  </Text>
                ))}
              </Text>
            </Box>
          ))}
        </Box>
      </Box>
    )
  })

  // 通知に足すと、Claude が通知の処理までサンタ口調で返すため、入力欄から送った文章だけに足す。スラッシュコマンドは指示を読ませる相手ではないので外す
  on('prompt.submit', ($, e, next) => {
    if (e.origin.kind !== 'composer' || e.command !== undefined) return next(e)
    return next({ ...e, context: [...(e.context ?? []), SANTA_VOICE] })
  })

  on('ui.render', { component: 'Spinner' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, word: SPINNER_WORD, suffix: '' } }),
  )

  on('ui.render', { plugin: 'christmas', component: ['gifts', 'snowmen'] }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const line = e.component === 'gifts' ? GIFT_LINE : SNOWMAN_LINE
    return (
      <Box height={1} overflow="hidden">
        <Text>{line.repeat(LINE_MAX_COLUMNS / LINE_WIDTH)}</Text>
      </Box>
    )
  })
}
