/** A film, fetched only when someone asks to see it. */
import { useEffect, useRef, useState } from 'react'
import { asset } from '../site'

export default function Film({ name, title, length, captions = false }: { name: 'ikirere-sim' | 'ikirere-orbit' | 'ikirere-launch'; title: string; length: string; captions?: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  // The player's own controls stand in until the page is live, and come back once the film runs.
  const [live, setLive] = useState(false)
  useEffect(() => setLive(true), [])
  return (
    <div className="window night relative">
      <video ref={video} className="aspect-video w-full" controls={playing || !live} playsInline preload="none" width={1920} height={1080} poster={asset(`/media/${name}-poster.jpg`)} src={asset(`/media/${name}.mp4`)}
        aria-label={title} onPlay={() => setPlaying(true)}>
        {captions && <track kind="captions" srcLang="en" label="English" src={asset(`/media/${name}.vtt`)} />}
      </video>
      {live && !playing && (
        <button type="button" onClick={() => void video.current?.play()} className="button solid absolute top-1/2 left-1/2 -translate-1/2 whitespace-nowrap shadow-2xl">
          <svg viewBox="0 0 12 14" width="11" height="13" aria-hidden><path d="M0 0v14l12-7z" fill="currentColor" /></svg>
          Play the film <span className="figure opacity-60">{length}</span>
        </button>
      )}
    </div>
  )
}
