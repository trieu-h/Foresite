import { useState } from 'react'
import { ArrowUpRight, Bookmark, PanelRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

const sites = [
  { name: 'Site 1' },
  { name: 'Site 2' },
  { name: 'Site 3' },
  { name: 'Site 4' },
  { name: 'Site 5' },
  { name: 'Site 6' },
  { name: 'Site 7' },
  { name: 'Site 8' },
]

function SiteCatalogue() {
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
            <div className="relative mb-2">
              <div className="bg-green-100 rounded-[9.6px] h-[128px]" />
              <ArrowUpRight className="absolute right-2 top-2" />
            </div>
            <div className="flex justify-between items-center">
              <div className="flex flex-col">
                <p className="font-[600] text-xl">{site.name}</p>
                <p className="text-gray-700">50.989, -114.145</p>
                <p className="text-gray-700">0.0mm/hr</p>
              </div>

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
