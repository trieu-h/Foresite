import { useState } from 'react'
import { ArrowLeft, ArrowRight, Compass, Plus, PanelRight, ArrowUpRight, Bookmark } from 'lucide-react'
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

function App() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex h-svh flex-col overflow-hidden">
      <header className="flex h-[65px] w-full items-center bg-white px-4 border-b-[1px] border-gray-200 justify-between">
        <div className="flex gap-5">
          <div className="gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Go back"
              className="bg-white text-gray-400 hover:text-gray-500 text-[16px]"
            >
              <ArrowLeft size={24} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Go forward"
              className="bg-white text-gray-400 hover:text-gray-500 text-[16px]"
            >
              <ArrowRight size={24} />
            </Button>
          </div>

          <Button
            className="bg-green-100 text-green-800 font-medium text-[16px]">
            <Compass size={24} />
            Home
          </Button>
        </div>

        <div>
          <Button variant="ghost" className="text-[16px] text-green-800">
            <Plus size={24} />
            Create a site
          </Button>
        </div>
      </header>
      <main className="flex min-h-0 flex-1">
        <div className="flex-1 bg-black"></div>
        <aside
          className={`flex min-h-0 shrink-0 flex-col bg-white pt-3 pr-6 pl-6 ${collapsed ? 'w-[276px]' : 'w-[552px]'}`}
        >
          <div className="flex justify-between items-center">
            <p className="text-[20px] font-[600] gray-800">Site Catalogue</p>
            <Button
              variant="ghost"
              onClick={() => setCollapsed((collapsed) => !collapsed)}
              className="border border-gray-200 p-4 rounded-full w-[54px] h-[54px] text-green-800 font-[600]"
            >
              <PanelRight size={24} />
            </Button>
          </div>
          <div
            className={`mt-4 grid min-h-0 flex-1 ${collapsed ? 'grid-cols-1' : 'grid-cols-2'} gap-x-6 gap-y-10 overflow-y-auto`}
          >
            {sites.map((site) => (
              <div key={site.name}>
                <div className="relative mb-2">
                 <div className="bg-green-100 rounded-[9.6px] h-[128px]" />
                 <ArrowUpRight className="absolute right-2 top-2"/>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <p className="font-[600] text-xl">{site.name}</p>
                    <p className="color-gray-700">50.989, -114.145</p>
                    <p className="color-gray-700">0.0mm/hr</p>
                  </div>

                  <Button variant="ghost">
                    <Bookmark size={24}/>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </main>
    </div>
  )
}

export default App
