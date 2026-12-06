import { useState } from 'react'
import {
  ArrowLeft, ArrowRight, Compass, Plus,
  SearchIcon, SlidersHorizontal, LayoutGrid
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { ButtonGroup } from "@/components/ui/button-group"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { FilterOptions, type FilterOptionsState } from "@/components/filter-options"
import { SortOptions } from "@/components/sort-options"
import { SiteCatalogue } from "@/components/site-catalogue"
import { MapView } from "@/components/map-view"

function App() {
  const [maximized, setMaximized] = useState(false)
  const [option, setOption] = useState<'sort' | 'filter' | null>(null)
  const [sortBy, setSortBy] = useState('newest')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [filters, setFilters] = useState<FilterOptionsState>(() => {
    const now = new Date()
    return {
      saved: false,
      uploaded: false,
      dateEnabled: false,
      start: null,
      end: null,
      view: new Date(now.getFullYear(), now.getMonth(), 1),
    }
  })

  return (
    <div className="flex h-svh flex-col overflow-hidden">
      <header className="flex h-[65px] w-full items-center bg-white px-4 border-b-[1px] border-gray-200 justify-between">
        <div className="flex gap-5 items-center">
          <div className="flex gap-0.5">
            <Button
              variant="gray-icon"
              aria-label="Go back"
            >
              <ArrowLeft size={24} />
            </Button>
            <Button
              variant="gray-icon"
              aria-label="Go forward"
            >
              <ArrowRight size={24} />
            </Button>
          </div>

          <Button variant="green-solid">
            <Compass size={24} />
            Home
          </Button>
        </div>

        <div>
          <Button variant="green-ghost">
            <Plus size={24} />
            Create a site
          </Button>
        </div>
      </header>
      <main className="flex min-h-1 flex-1">
        <div className="flex-1 relative">
          <MapView
            maximized={maximized}
            onToggleMaximize={() => setMaximized((maximized) => !maximized)}
          />

          <div className="absolute z-overlay left-[50%] translate-x-[-50%] top-3 flex gap-3">
            <InputGroup className="bg-white h-[54px] w-[600px] rounded-[100px]">
              <InputGroupAddon className="text-green-800"><SearchIcon size={20} strokeWidth={2} /></InputGroupAddon>
              <InputGroupInput placeholder="Search for a site" />
              <InputGroupAddon align="inline-end">
                <Button variant="circular-green">
                  <ArrowRight strokeWidth={2} size={20} />
                </Button>
              </InputGroupAddon>
            </InputGroup>

            <ButtonGroup>
              <Popover
                onOpenChange={(open) =>
                  setOption((prev) => (open ? 'filter' : prev === 'filter' ? null : prev))
                }
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="dual-button"
                    aria-pressed={option === 'filter'}
                    className="rounded-l-[100px]"
                  >
                    <SlidersHorizontal size={20} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="center" sideOffset={8} className="w-fit min-w-[280px] rounded-[24px] border-0 p-3 shadow-xl z-overlay">
                  <FilterOptions value={filters} onChange={setFilters} />
                </PopoverContent>
              </Popover>

              <Popover
                onOpenChange={(open) =>
                  setOption((prev) => (open ? 'sort' : prev === 'sort' ? null : prev))
                }
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="dual-button"
                    aria-pressed={option === 'sort'}
                    className="rounded-r-[100px]"
                  >
                    <LayoutGrid size={20} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" sideOffset={8} className="w-fit rounded-[24px] border-0 p-3 shadow-xl z-overlay">
                  <SortOptions
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSortByChange={setSortBy}
                    onSortOrderChange={setSortOrder}
                  />
                </PopoverContent>
              </Popover>
            </ButtonGroup>
          </div>

        </div>

        {!maximized && <SiteCatalogue />}
      </main >
    </div >
  )
}

export default App
