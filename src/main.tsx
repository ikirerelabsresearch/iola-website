import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router'
import './index.css'
import App from './App'
import { preload } from './routes'

/** A build made to be previewed from a folder has no addresses of its own, so it keeps its place in memory. */
const inFolder = import.meta.env.VITE_IN_FOLDER === 'true'
const Router = inFolder ? MemoryRouter : BrowserRouter
const root = document.getElementById('root')!
const site = <StrictMode><Router><App /></Router></StrictMode>

void preload(inFolder ? '/' : window.location.pathname).then(() => {
  if (root.firstElementChild) hydrateRoot(root, site)
  else createRoot(root).render(site)
})
