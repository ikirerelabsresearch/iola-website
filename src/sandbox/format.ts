/** How the sandbox writes its numbers. Every figure on the page goes through here, so server and browser print the same text. */

const two = (n: number) => String(n).padStart(2, '0')

/** Mission elapsed time: 00:26:11, or 4 d 02:30 once it passes a day. */
export function clock(seconds: number) {
  const s = Math.round(Math.abs(seconds))
  const days = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60)
  return days ? `${days} d ${two(h)}:${two(m)}` : `${two(h)}:${two(m)}:${two(s % 60)}`
}

/** A length of time in words, which stays on one line: 3 min 14 s, 2 h 5 min, 4 days 2 h. */
export function span(seconds: number) {
  const s = Math.round(Math.abs(seconds))
  const days = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60)
  const rest = (more: number, unit: string) => (more ? ` ${more} ${unit}` : '')
  const words = days ? `${days} ${days === 1 ? 'day' : 'days'}${rest(h, 'h')}` : h ? `${h} h${rest(m, 'min')}` : m ? `${m} min${rest(s % 60, 's')}` : `${s} s`
  return words.replaceAll(' ', '\u00a0')
}

/** The deadline as the mission sentence says it. */
export const deadline = (hours: number) => (hours < 72 ? `${hours} hours` : `${hours / 24} days`)

const minus = (text: string) => text.replace('-', '−')
export const fixed = (value: number, digits = 1) => minus(value.toFixed(digits))
export const signed = (value: number, digits = 1) => (value > 0 ? '+' : '') + fixed(value, digits)
/** The decimals that show on which side of its limit a value falls: one, or up to three when it is that close. */
export const decimals = (margin: number) => Math.min(3, Math.max(1, Math.ceil(-Math.log10(2 * Math.abs(margin)))))
/** With commas by thousands. The browser's own formatter would do it too, and take 15 ms to wake up. */
export const whole = (value: number) => minus(String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, ','))
