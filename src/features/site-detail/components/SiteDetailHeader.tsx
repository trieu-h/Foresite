// TEMP: swap for the shared header once Trieu extracts one out of App.tsx.
import { ArrowLeft, ArrowRight, Bookmark, ChartColumn, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SiteDetailHeader({ siteName }: { siteName: string }) {
  return (
    <header className="flex h-16 w-full shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" aria-label="Go back" className="text-gray-900">
            <ArrowLeft className="size-5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Go forward" className="text-gray-400">
            <ArrowRight className="size-5" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex h-[34px] items-center gap-2 rounded-lg bg-green-100 pr-2 pl-3 text-[15px] font-medium text-green-800">
            <ChartColumn className="size-[18px]" aria-hidden />
            <span>Site Details: {siteName}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Bookmark ${siteName}`}
              className="text-green-800 hover:bg-green-200"
            >
              <Bookmark className="size-[18px]" />
            </Button>
          </div>
          <Button
            size="icon"
            aria-label="Open a new tab"
            className="h-[34px] w-[38px] bg-green-100 text-green-800 hover:bg-green-200"
          >
            <Plus className="size-5" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" className="text-[15px] font-medium text-green-800">
          <Plus className="size-5" />
          Create a Site
        </Button>
        <span className="size-10 shrink-0 rounded-full bg-green-200" aria-hidden />
      </div>
    </header>
  )
}
