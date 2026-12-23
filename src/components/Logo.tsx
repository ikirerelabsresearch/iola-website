/** Ikirere mark: orbital arc, solar sweep and horizon, redrawn from the logo. The ink follows the surface it stands on. */
export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="30" height="22" viewBox="0 0 60 44" fill="none" aria-hidden>
        <path d="M10 34C8 16 22 4 36 6c8 1 13 5 15 9" stroke="#2f7af0" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M33 33c10-3 17-9 20-17" stroke="#f2b51d" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M4 40c14-10 38-10 52 0" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
        <rect x="51" y="5" width="6" height="6" rx="1" transform="rotate(35 54 8)" fill="currentColor" />
      </svg>
      <span className="text-[1.0625rem] font-semibold tracking-[0.2em]">IKIRER<span className="text-[#f2b51d] [.bench_&]:text-[#c98a00]">E</span></span>
    </span>
  )
}
