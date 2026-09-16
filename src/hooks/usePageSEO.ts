import { useEffect } from 'react'

const SITE_NAME = 'Ikirere'
const DEFAULT_TITLE = 'Ikirere — Autonomous Infrastructure for Space Operations'
const BASE_URL = 'https://ikirere.com'

export function usePageSEO(opts: {
  title: string
  description: string
  path?: string
}) {
  useEffect(() => {
    const fullTitle = opts.title ? `${opts.title} — ${SITE_NAME}` : DEFAULT_TITLE
    document.title = fullTitle

    const setMeta = (attr: string, key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.content = content
    }

    setMeta('name', 'description', opts.description)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', opts.description)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', opts.description)

    if (opts.path !== undefined) {
      const url = `${BASE_URL}${opts.path}`
      setMeta('property', 'og:url', url)

      let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = url
    }
  }, [opts.title, opts.description, opts.path])
}
