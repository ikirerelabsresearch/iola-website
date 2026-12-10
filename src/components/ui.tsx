import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'

/* ── Scroll reveal ─────────────────────────────────────────── */
export function Reveal({ children, className = '', as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('visible'); obs.disconnect() }
    }, { threshold: 0.1 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return <Tag ref={ref as never} className={`reveal ${className}`}>{children}</Tag>
}

/* ── Eyebrow: ■ LABEL ──────────────────────────────────────── */
export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`mono flex items-center gap-2 mb-5 ${light ? 'text-white/80' : 'text-ink'}`}>
      <span className={`inline-block w-[7px] h-[7px] ${light ? 'bg-white' : 'bg-ink'}`} />
      {children}
    </p>
  )
}

/* ── Buttons ───────────────────────────────────────────────── */
const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M7.5 3l4 4-4 4" /></svg>
)
const ExtArrow = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l5-5M4.5 3.5h4v4" /></svg>
)

export function Button({ to, href, children, variant = 'outline', arrow = false }: {
  to?: string; href?: string; children: ReactNode; variant?: 'outline' | 'solid' | 'light'; arrow?: boolean
}) {
  const cls = `btn btn-${variant}`
  if (href) {
    const external = href.startsWith('http')
    return (
      <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}{external ? <ExtArrow /> : arrow ? <Arrow /> : null}
      </a>
    )
  }
  return <Link to={to!} className={cls}>{children}{arrow && <Arrow />}</Link>
}

/* ── Responsive 4K image: /media/x.webp → 1080 / 1920 / 3840 ── */
export function Img({ src, alt = '', sizes = '100vw', className = '', priority = false }: { src: string; alt?: string; sizes?: string; className?: string; priority?: boolean }) {
  const b = src.replace(/\.webp$/, '')
  const set = src.startsWith('/media/') && src.endsWith('.webp') ? `${b}-1080.webp 1080w, ${b}-1920.webp 1920w, ${b}.webp 3840w` : undefined
  return <img src={set ? `${b}-1920.webp` : src} srcSet={set} sizes={sizes} alt={alt} className={className}
    loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchPriority: 'high' as const } : {})} />
}

/* ── Full-bleed hero ───────────────────────────────────────── */
export function Hero({ image, title, subtitle, eyebrow, tall = false, align = 'bottom', children }: {
  image: string; title: ReactNode; subtitle?: ReactNode; eyebrow?: string; tall?: boolean
  align?: 'bottom' | 'center'; children?: ReactNode
}) {
  return (
    <section className={`relative overflow-hidden bg-ink text-white ${tall ? 'h-[100svh] min-h-[640px]' : 'h-[72svh] min-h-[520px]'}`}>
      <Img src={image} priority className="absolute inset-0 w-full h-full object-cover hero-drift" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,7,12,.55) 0%, rgba(5,7,12,.05) 30%, rgba(5,7,12,.15) 60%, rgba(5,7,12,.75) 100%)' }} />
      <div className={`relative z-10 h-full max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col ${align === 'center' ? 'items-center justify-center text-center' : 'justify-end pb-14 md:pb-20'}`}>
        {eyebrow && <div className="rise"><Eyebrow light>{eyebrow}</Eyebrow></div>}
        <h1 className={`display rise ${tall ? 'text-[clamp(2.6rem,6vw,5.4rem)] max-w-[22ch]' : 'text-[clamp(2.4rem,5vw,4.4rem)] max-w-[18ch]'}`}>{title}</h1>
        {subtitle && <p className="rise-2 mt-5 text-[clamp(1.05rem,1.4vw,1.3rem)] text-white/85 max-w-[52ch] leading-relaxed">{subtitle}</p>}
        {children && <div className={`rise-3 mt-9 flex gap-3 flex-wrap ${align === 'center' ? 'justify-center' : ''}`}>{children}</div>}
      </div>
    </section>
  )
}

/* ── Split row: text cell + media cell, hairline divided ──── */
export function Split({ eyebrow, title, children, image, imageAlt = '', flip = false, cta, media, tint = false }: {
  eyebrow: string; title: ReactNode; children: ReactNode; image?: string; imageAlt?: string
  flip?: boolean; cta?: ReactNode; media?: ReactNode; tint?: boolean
}) {
  const text = (
    <div className={`p-6 md:p-12 flex flex-col ${flip ? 'md:hair-l' : 'md:hair-r'} md:col-span-5 lg:col-span-4`}>
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="h-section mb-5">{title}</h2>
        <div className="body-lg space-y-4">{children}</div>
        {cta && <div className="mt-9 flex gap-3 flex-wrap">{cta}</div>}
      </Reveal>
    </div>
  )
  const pic = (
    <div className="p-6 md:p-12 md:col-span-7 lg:col-span-8">
      <Reveal className="h-full">
        {media ?? (
          <div className="media aspect-[16/9] h-full max-h-[560px] w-full">
            <Img src={image!} alt={imageAlt} className="parallax" sizes="(min-width: 768px) 62vw, 100vw" />
          </div>
        )}
      </Reveal>
    </div>
  )
  return (
    <section className={`hair-b ${tint ? 'bg-mist' : ''}`}>
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-12">
        {flip ? <>{pic}{text}</> : <>{text}{pic}</>}
      </div>
    </section>
  )
}

/* ── Frame for live 3D / video media ───────────────────────── */
export function MediaBox({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`media relative w-full aspect-[4/3] md:aspect-[16/10] ${className}`}>{children}</div>
}

/* ── Centered statement band (tinted) ──────────────────────── */
export function Statement({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <section className="bg-mist hair-b">
      <Reveal className="max-w-[980px] mx-auto px-6 py-20 md:py-28 text-center">
        <h2 className="h-section mb-6">{title}</h2>
        {children && <div className="body-lg text-ink-3 max-w-[760px] mx-auto space-y-4">{children}</div>}
      </Reveal>
    </section>
  )
}

/* ── Section header row (eyebrow + title, full width) ──────── */
export function SectionHead({ eyebrow, title, children, right }: { eyebrow: string; title: ReactNode; children?: ReactNode; right?: ReactNode }) {
  return (
    <div className="hair-b">
      <Reveal className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 pb-10 md:pt-20 md:pb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="h-section max-w-[22ch]">{title}</h2>
          {children && <div className="body-lg mt-5 max-w-[62ch]">{children}</div>}
        </div>
        {right}
      </Reveal>
    </div>
  )
}

/* ── Cell grid (hairline-bordered cards) ───────────────────── */
export function CellGrid({ children, cols = 3 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const c = { 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-2 lg:grid-cols-4' }[cols]
  return (
    <div className="hair-b">
      <div className="max-w-[1440px] mx-auto">
        <div className={`grid grid-cols-1 ${c} gap-px bg-line [&>*]:bg-white`}>
          {children}
        </div>
      </div>
    </div>
  )
}

export function Cell({ kicker, title, children, footer }: { kicker?: ReactNode; title: ReactNode; children?: ReactNode; footer?: ReactNode }) {
  return (
    <Reveal className="p-6 md:p-10 flex flex-col min-h-[240px]">
      {kicker && <div className="mono text-ink-3 mb-6">{kicker}</div>}
      <h3 className="text-[1.35rem] font-medium tracking-[-0.015em] leading-snug mb-3">{title}</h3>
      {children && <div className="text-[15.5px] leading-relaxed text-ink-2">{children}</div>}
      {footer && <div className="mt-auto pt-8">{footer}</div>}
    </Reveal>
  )
}

export function Chip({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <span className={`mono text-[11px] px-2.5 py-1.5 rounded-[3px] ${dark ? 'bg-white/10 text-white/80' : 'bg-chip text-ink-2'}`}>{children}</span>
}

/* ── Closing CTA band ──────────────────────────────────────── */
export function CtaBand({ eyebrow, title, children, image, cta }: { eyebrow: string; title: ReactNode; children: ReactNode; image: string; cta: ReactNode }) {
  return <Split eyebrow={eyebrow} title={title} image={image} cta={cta} tint>{children}</Split>
}
