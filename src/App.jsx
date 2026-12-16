import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { prayers, categoryLabels } from './data/index.js'
import './App.css'

const FONT_SIZES = [16, 18, 20, 22, 26, 30]
const THEMES = ['auto', 'light', 'dark']
const pick = (label, hindi) => {
  const [en, hi] = label.split(' / ')
  return hindi ? hi ?? en : en
}

/* ---------- Small helpers ---------- */
function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(`prayerhub:${key}`)
      return raw === null ? initial : JSON.parse(raw)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(`prayerhub:${key}`, JSON.stringify(value))
    } catch {
      /* storage unavailable (private mode) — settings just won't persist */
    }
  }, [key, value])
  return [value, setValue]
}

const readRoute = () => {
  if (window.location.hash === '#/japa') return 'japa'
  const m = window.location.hash.match(/^#\/p\/([\w-]+)/)
  return m ? m[1] : null
}

function useRoute() {
  const [id, setId] = useState(readRoute)
  useEffect(() => {
    const onChange = () => setId(readRoute())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return id
}

// Prayer text is simple markdown: "# h", "## h", blank-line separated stanzas.
function PrayerText({ text, lang, size }) {
  const blocks = text.trim().split(/\n{2,}/)
  return (
    <article className="markdown" lang={lang} style={{ '--read-size': `${size}px` }}>
      {blocks.map((block, i) => {
        const h = block.match(/^(#{1,3})\s+(.*)$/)
        if (h) return h[1].length === 1 ? <h2 key={i} className="prayer-title">{h[2]}</h2> : <h3 key={i}>{h[2]}</h3>
        return <p key={i}>{block.split('\n').map(l => l.trimEnd()).join('\n')}</p>
      })}
    </article>
  )
}

/* ---------- Icons (inline SVG, no deps) ---------- */
const Icon = ({ children, fill = 'none', strokeWidth = 2 }) => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)
const SearchIcon = () => <Icon><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Icon>
const MalaIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i * 36 - 90) * (Math.PI / 180)
      return <circle key={i} cx={12 + 8.5 * Math.cos(a)} cy={12 + 8.5 * Math.sin(a)} r={i === 0 ? 2.2 : 1.7} />
    })}
  </svg>
)
const BackIcon = () => <Icon><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></Icon>
const SunIcon = () => <Icon><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Icon>
const MoonIcon = () => <Icon><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></Icon>
const AutoIcon = () => <Icon><circle cx="12" cy="12" r="9" /><path d="M12 3v18a9 9 0 0 0 0-18Z" fill="currentColor" /></Icon>
const LotusIcon = () => (
  <Icon strokeWidth={1.6}>
    <path d="M12 4c1.8 1.8 2.6 3.8 2.6 6-1 .9-1.8 1.4-2.6 1.4s-1.6-.5-2.6-1.4c0-2.2.8-4.2 2.6-6Z" />
    <path d="M4.5 9c2.6.2 4.5 1.2 5.7 3-.3 1.8-1 3.2-2.2 4.2-2-.8-3.3-2.6-3.5-5.4V9Z" />
    <path d="M19.5 9c-2.6.2-4.5 1.2-5.7 3 .3 1.8 1 3.2 2.2 4.2 2-.8 3.3-2.6 3.5-5.4V9Z" />
    <path d="M2.5 15c2.5 3.4 5.7 5 9.5 5s7-1.6 9.5-5" />
  </Icon>
)
const FlagIcon = () => (
  <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
    <circle cx="16" cy="6" r="3.5" />
    <rect x="14" y="8" width="4" height="52" rx="2" />
    <path d="M18 10H58L47 23L58 36H18Z" />
  </svg>
)
const themeIcons = { auto: <AutoIcon />, light: <SunIcon />, dark: <MoonIcon /> }

/* ---------- Prayer card ---------- */
function PrayerCard({ prayer, hindi, onOpen }) {
  return (
    <a className="card" href={`#/p/${prayer.id}`} onClick={onOpen}>
      <div className="card-media">
        <img src={prayer.imageThumb} alt="" width="360" height="360" loading="lazy" style={{ objectPosition: prayer.imagePos }} />
        <span className="card-badge">{pick(categoryLabels[prayer.category], hindi)}</span>
      </div>
      <div className="card-body">
        <div className="card-title">{hindi ? prayer.title : prayer.englishTitle}</div>
        <div className="card-meta">
          <span className="chip">{pick(prayer.deityLabel, hindi)}</span>
        </div>
      </div>
    </a>
  )
}

/* ---------- Detail view ---------- */
function PrayerDetail({ prayer, prev, next, hindi, sizeIdx, setSizeIdx }) {
  const title = hindi ? prayer.title : prayer.englishTitle

  return (
    <main className="detail">
      <div className="detail-toolbar">
        <a className="back" href="#/">
          <BackIcon /> {hindi ? 'मागे' : 'Back'}
        </a>
        <div className="tools">
          <div className="seg" role="group" aria-label={hindi ? 'अक्षरांचा आकार' : 'Text size'}>
            <button onClick={() => setSizeIdx(i => Math.max(0, i - 1))} disabled={sizeIdx === 0} aria-label={hindi ? 'अक्षरे लहान करा' : 'Smaller text'}>A−</button>
            <button onClick={() => setSizeIdx(i => Math.min(FONT_SIZES.length - 1, i + 1))} disabled={sizeIdx === FONT_SIZES.length - 1} aria-label={hindi ? 'अक्षरे मोठी करा' : 'Larger text'}>A+</button>
          </div>
        </div>
      </div>

      <div className="detail-hero">
        <img src={prayer.image} alt="" width="900" height="600" style={{ objectPosition: prayer.imagePos }} />
        <div className="detail-hero-scrim" />
        <div className="detail-hero-text">
          <span className="chip chip-gold">{pick(prayer.deityLabel, hindi)}</span>
          <h1 lang={hindi ? prayer.lang : 'en'}>{title}</h1>
        </div>
      </div>

      <div className="detail-body">
        <PrayerText
          key={hindi ? 'deva' : 'roman'}
          text={hindi ? prayer.devanagari : prayer.transliteration}
          lang={hindi ? prayer.lang : 'en'}
          size={FONT_SIZES[sizeIdx]}
        />
        <nav className="pager" aria-label={hindi ? 'इतर प्रार्थना' : 'More prayers'}>
          {prev ? (
            <a href={`#/p/${prev.id}`}><small>← {hindi ? 'मागील' : 'Previous'}</small>{hindi ? prev.title : prev.englishTitle}</a>
          ) : <span />}
          {next ? (
            <a className="next" href={`#/p/${next.id}`}><small>{hindi ? 'पुढील' : 'Next'} →</small>{hindi ? next.title : next.englishTitle}</a>
          ) : <span />}
        </nav>
        <ImageCredit credit={prayer.imageCredit} hindi={hindi} />
      </div>
    </main>
  )
}

// Links open in a new tab without sending a referrer, so Wikimedia doesn't learn which prayer was open.
const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' }

function ImageCredit({ credit, hindi }) {
  const license = pick(credit.license, hindi)
  return (
    <p className="credit">
      {hindi ? 'चित्र' : 'Image'}:{' '}
      <a href={credit.url} {...EXTERNAL}>{credit.work}</a>, {credit.author} ·{' '}
      {credit.licenseUrl ? <a href={credit.licenseUrl} {...EXTERNAL}>{license}</a> : license}
      {' · '}{hindi ? 'स्रोत: विकिमीडिया कॉमन्स' : 'via Wikimedia Commons'}
    </p>
  )
}

/* ---------- Japa counter (108 per mala) ---------- */
const MALA = 108
// Ring of 108 rudraksh beads + the sumeru (guru) bead at the top = 109 slots.
const MALA_CX = 150
const MALA_CY = 160
const MALA_R = 122
const BEADS = Array.from({ length: MALA }, (_, i) => {
  const a = (((i + 1) * 360) / (MALA + 1) - 90) * (Math.PI / 180)
  return { x: MALA_CX + MALA_R * Math.cos(a), y: MALA_CY + MALA_R * Math.sin(a) }
})

function MalaBeads({ count, complete }) {
  return (
    <svg viewBox="0 0 300 310" aria-hidden="true" className="mala">
      <defs>
        <radialGradient id="rudraksh" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#c8935c" />
          <stop offset="0.55" stopColor="#7d4b27" />
          <stop offset="1" stopColor="#3b2112" />
        </radialGradient>
        <radialGradient id="rudraksh-lit" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffe3a3" />
          <stop offset="0.5" stopColor="#ff9a2e" />
          <stop offset="1" stopColor="#b84a00" />
        </radialGradient>
        <radialGradient id="rudraksh-guru" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#d9a441" />
          <stop offset="0.5" stopColor="#8a5a1c" />
          <stop offset="1" stopColor="#3b2112" />
        </radialGradient>
      </defs>

      <circle cx={MALA_CX} cy={MALA_CY} r={MALA_R - 9} className="mala-disc" />
      {/* the thread */}
      <circle cx={MALA_CX} cy={MALA_CY} r={MALA_R} className="mala-thread" />

      {/* tassel hanging from the sumeru */}
      <g className="mala-tassel">
        <path d={`M${MALA_CX} ${MALA_CY - MALA_R - 6} V${MALA_CY - MALA_R - 22}`} />
        <path d={`M${MALA_CX - 6} ${MALA_CY - MALA_R - 22} h12 l3 20 h-18 z`} />
      </g>

      {/* 108 beads */}
      {BEADS.map((b, i) => {
        const n = i + 1
        const done = complete || n <= count
        const current = !complete && n === count
        return (
          <circle
            key={n}
            cx={b.x}
            cy={b.y}
            r={current ? 5 : 3.4}
            className={`bead ${done ? 'done' : ''} ${current ? 'current' : ''}`}
            fill={done ? 'url(#rudraksh-lit)' : 'url(#rudraksh)'}
          />
        )
      })}

      {/* sumeru / guru bead */}
      <circle cx={MALA_CX} cy={MALA_CY - MALA_R} r="7.5" fill="url(#rudraksh-guru)" className="bead-guru" />
      <circle cx={MALA_CX} cy={MALA_CY - MALA_R} r="2.2" className="bead-guru-cap" />
    </svg>
  )
}

function JapaCounter({ hindi }) {
  const [count, setCount] = useStored('japaCount', 0)
  const [malas, setMalas] = useStored('japaMalas', 0)
  const [confirmReset, setConfirmReset] = useState(false)
  const [complete, setComplete] = useState(false) // brief "all 108 lit" moment
  const tickRef = useRef(null)
  // Android/desktop: Vibration API. iOS Safari has none, but (17.4+) toggling a
  // <input type="checkbox" switch> gives a haptic tick, so we click a hidden one.
  const buzz = (pattern, times = 1) => {
    if (navigator.vibrate) return navigator.vibrate(pattern)
    for (let i = 0; i < times; i++) setTimeout(() => tickRef.current?.click(), i * 120)
  }

  useEffect(() => {
    if (!complete) return
    const t = setTimeout(() => setComplete(false), 900)
    return () => clearTimeout(t)
  }, [complete])

  const tap = () => {
    setConfirmReset(false)
    if (count + 1 >= MALA) {
      setCount(0)
      setMalas(m => m + 1)
      setComplete(true)
      buzz([80, 60, 80, 60, 200], 3)
    } else {
      setCount(count + 1)
      buzz(15)
    }
  }
  const undo = () => {
    setConfirmReset(false)
    setComplete(false)
    if (count > 0) setCount(count - 1)
    else if (malas > 0) {
      setMalas(malas - 1)
      setCount(MALA - 1)
    }
  }
  const reset = () => {
    if (!confirmReset) return setConfirmReset(true)
    setCount(0)
    setMalas(0)
    setConfirmReset(false)
    setComplete(false)
  }

  return (
    <main className="detail japa">
      <a className="back" href="#/">
        <BackIcon /> {hindi ? 'मागे' : 'Back'}
      </a>
      <h1 className="japa-title">{hindi ? 'जप माळ' : 'Japa Mala'}</h1>
      <p className="japa-sub">{hindi ? `प्रत्येक माळेत ${MALA} मणी` : `${MALA} beads per mala`}</p>

      <label className="haptic-tick" aria-hidden="true" ref={tickRef}>
        <input type="checkbox" tabIndex={-1} {...{ switch: '' }} />
      </label>

      <button className="japa-dial" onClick={tap} aria-label={hindi ? 'मोजणी वाढवा' : 'Count one'}>
        <MalaBeads count={count} complete={complete} />
        <span className="japa-count" aria-live="polite">{complete ? MALA : count}</span>
        <span className="japa-of">/ {MALA}</span>
      </button>

      <div className="japa-malas">
        <strong>{malas}</strong> {hindi ? 'माळा पूर्ण' : malas === 1 ? 'mala completed' : 'malas completed'}
        <span> · {malas * MALA + count} {hindi ? 'एकूण जप' : 'total'}</span>
      </div>

      <div className="japa-actions">
        <button className="pill" onClick={undo} disabled={!count && !malas}>{hindi ? 'पूर्ववत' : 'Undo'}</button>
        <button className={`pill ${confirmReset ? 'danger' : ''}`} onClick={reset} disabled={!count && !malas}>
          {confirmReset ? (hindi ? 'नक्की रीसेट?' : 'Tap again to reset') : hindi ? 'रीसेट' : 'Reset'}
        </button>
      </div>
    </main>
  )
}

/* ---------- App ---------- */
export default function App() {
  const routeId = useRoute()
  const selIdx = useMemo(() => prayers.findIndex(p => p.id === routeId), [routeId])
  const selected = selIdx >= 0 ? prayers[selIdx] : null
  const isJapa = routeId === 'japa'

  const [hindi, setHindi] = useStored('hindi', false)
  const [sizeIdx, setSizeIdx] = useStored('sizeIdx', 2)
  const [theme, setTheme] = useStored('theme', 'auto')
  const [lastRead, setLastRead] = useStored('lastRead', null)
  const [query, setQuery] = useState('')
  const [pickedCategory, setCategory] = useState('All')
  const listScroll = useRef(0)

  // Theme: "auto" follows the system, otherwise force light/dark.
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'auto') delete root.dataset.theme
    else root.dataset.theme = theme
  }, [theme])

  // Scroll: top for a prayer, restore the list position when coming back.
  useEffect(() => {
    window.scrollTo({ top: selected || isJapa ? 0 : listScroll.current })
  }, [selected, isJapa])

  useEffect(() => {
    if (selected) setLastRead(selected.id)
    document.title = isJapa
      ? 'Japa · PrayerHub'
      : selected
        ? `${hindi ? selected.title : selected.englishTitle} · PrayerHub`
        : 'PrayerHub'
    document.documentElement.lang = hindi ? 'mr' : 'en'
  }, [selected, isJapa, hindi, setLastRead])

  const rememberScroll = useCallback(() => {
    listScroll.current = window.scrollY
  }, [])

  const category = pickedCategory
  const categories = useMemo(() => ['All', ...new Set(prayers.map(p => p.category))], [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return prayers.filter(p => {
      if (category !== 'All' && p.category !== category) return false
      return (
        !q ||
        [p.title, p.englishTitle, p.deityLabel, p.deity, p.category, categoryLabels[p.category], p.transliteration, p.devanagari]
          .some(field => field.toLowerCase().includes(q))
      )
    })
  }, [query, category])

  const last = !query && category === 'All' ? prayers.find(p => p.id === lastRead) : null

  return (
    <div className="app">
      <div className="bg-photo" aria-hidden="true" />
      <div className="bg-tint" aria-hidden="true" />

      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/">
            <span className="brand-mark"><FlagIcon /></span>
            <span className="brand-text">
              PrayerHub
            </span>
          </a>
          <div className="topbar-actions">
            <a className="icon-btn japa-link" href="#/japa" aria-label={hindi ? 'जप माळ' : 'Japa counter'} title={hindi ? 'जप माळ' : 'Japa counter'}>
              <MalaIcon /> <span>{hindi ? 'जप' : 'Japa'}</span>
            </a>
            <button
              className="icon-btn"
              onClick={() => setTheme(t => THEMES[(THEMES.indexOf(t) + 1) % THEMES.length])}
              aria-label={`Theme: ${theme}`}
              title={`Theme: ${theme}`}
            >
              {themeIcons[theme]}
            </button>
            <button className="language-switch" onClick={() => setHindi(v => !v)} aria-label={hindi ? 'Switch interface to English' : 'इंटरफेस मराठीत बदला'}>
              {hindi ? 'English' : 'मराठी'}
            </button>
          </div>
        </div>
      </header>

      <div className="content">
        {isJapa ? (
          <JapaCounter hindi={hindi} />
        ) : selected ? (
          <PrayerDetail
            prayer={selected}
            hindi={hindi}
            prev={prayers[selIdx - 1]}
            next={prayers[selIdx + 1]}
            sizeIdx={sizeIdx}
            setSizeIdx={setSizeIdx}
          />
        ) : (
          <main className="home">
            <section className="hero">
              <h1>{hindi ? 'आरत्या आणि प्रार्थना' : <>Find your <em>peace</em></>}</h1>
              <p>{hindi ? 'देवनागरी आणि इंग्रजी लिपीत वाचा.' : 'Read aartis and prayers in clear Roman script.'}</p>
              <div className="search">
                <SearchIcon />
                <input
                  type="search"
                  placeholder={hindi ? 'प्रार्थना शोधा…' : 'Search prayers…'}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  aria-label="Search prayers and deities / प्रार्थना आणि देवता शोधा"
                />
              </div>
              {last && (
                <a className="continue" href={`#/p/${last.id}`} onClick={rememberScroll}>
                  {hindi ? 'पुढे सुरू ठेवा: ' : 'Continue: '}
                  <strong>{hindi ? last.title : last.englishTitle}</strong> →
                </a>
              )}
            </section>

            <div className="filters" role="group" aria-label="Filter by category / प्रकार निवडा">
              {categories.map(c => (
                <button
                  key={c}
                  className={`filter ${category === c ? 'active' : ''}`}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  {pick(categoryLabels[c], hindi)}
                </button>
              ))}
            </div>

            {filtered.length ? (
              <div className="grid">
                {filtered.map(p => (
                  <PrayerCard
                    key={p.id}
                    prayer={p}
                    hindi={hindi}
                    onOpen={rememberScroll}
                  />
                ))}
              </div>
            ) : (
              <div className="empty">
                <LotusIcon />
                <p>{hindi ? 'एकही प्रार्थना सापडली नाही.' : 'No prayers match your search.'}</p>
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  )
}
