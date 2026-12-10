/* Ikirere mark: orbital arc, solar swoosh and horizon — redrawn from the logo as SVG */
export default function Logo({ light = false, className = '' }: { light?: boolean; className?: string }) {
  const ink = light ? '#ffffff' : '#0b0d12'
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="30" height="22" viewBox="0 0 60 44" fill="none" aria-hidden>
        <path d="M10 34 C 8 16, 22 4, 36 6 C 44 7, 49 11, 51 15" stroke="#1f6feb" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M33 33 C 43 30, 50 24, 53 16" stroke="#f2b51d" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M4 40 C 18 30, 42 30, 56 40" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />
        <rect x="51" y="5" width="6" height="6" rx="1" transform="rotate(35 54 8)" fill={ink} />
      </svg>
      <span className="text-[17px] font-semibold tracking-[0.22em]" style={{ color: ink }}>
        IKIRER<span style={{ color: '#f2b51d' }}>E</span>
      </span>
    </span>
  )
}
