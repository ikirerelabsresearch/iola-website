/** Text in which a hyphenated word stays on one line. */
export default function Unbroken({ children }: { children: string }) {
  return children.split(/(\w+-\w+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))
}
