// Dev-only entry point so Site Detail has a URL before the app has a router.
// Delete this and site-detail.html once routing lands.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import SiteDetailPage from './features/site-detail/SiteDetailPage.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SiteDetailPage
      siteId="calgary_site"
      siteName="calgary_site"
      center={{ lat: 50.98731, lng: -114.14087 }}
    />
  </StrictMode>,
)
