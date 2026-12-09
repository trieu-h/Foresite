import { useState } from 'react'
import { ArrowUpRight, Bookmark, PanelRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Site } from '@/app';

type SiteCatalogueProps = {
  onSelectSite: (site: Site) => void
  sites: Site[]
}

function SiteCatalogue({ onSelectSite, sites }: SiteCatalogueProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`flex min-h-0 shrink-0 flex-col bg-white pt-3 pr-6 pl-6 ${collapsed ? 'w-[276px]' : 'w-[552px]'}`}
    >
      <div className="flex justify-between items-center">
        <p className="text-[20px] font-[600] text-gray-800">Site Catalogue</p>
        <Button
          variant="circular-icon"
          onClick={() => setCollapsed((collapsed) => !collapsed)}
        >
          <PanelRight size={20} />
        </Button>
      </div>
      <div
        className={`mt-4 grid min-h-0 flex-1 ${collapsed ? 'grid-cols-1' : 'grid-cols-2'} gap-x-6 gap-y-10 overflow-y-auto`}
      >
        {sites.map((site) => (
          <div key={site.name}>
            <button
              type="button"
              onClick={() => onSelectSite(site)}
              aria-label={`View ${site.name}`}
              className="relative mb-2 block w-full"
            >
              <div className="bg-green-100 rounded-[9.6px] h-[128px]" />
              <ArrowUpRight className="absolute right-2 top-2" />
            </button>
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => onSelectSite(site)}
                className="flex flex-col text-left"
              >
                <p className="font-[600] text-xl">{site.name}</p>
                <p className="text-gray-700">{site.lat.toFixed(3)}, {site.lng.toFixed(3)}</p>
                <p className="text-gray-700">0.0mm/hr</p>
              </button>

              <Button variant="gray-icon">
                <Bookmark size={24} />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  )
}

export { SiteCatalogue }
export type { Site }
