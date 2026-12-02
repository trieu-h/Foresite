import { ArrowLeft, ArrowRight, Compass, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-[65px] w-full items-center bg-white px-4 border-b-[1px] justify-between">
        <div className="flex gap-5">
          <div className="gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Go back"
              className="bg-white text-gray-400 hover:text-gray-500 text-[16px]"
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Go forward"
              className="bg-white text-gray-400 hover:text-gray-500 text-[16px]"
            >
              <ArrowRight />
            </Button>
          </div>

          <Button
            className="bg-green-100 text-green-800 font-medium text-[16px]">
            <Compass/>
            Home
          </Button>
        </div>

        <div>
          <Button variant="ghost" className="text-[16px] text-green-800">
            <Plus/>
            Create a site
          </Button>
        </div>
      </header>
      <main className="flex-1"></main>
    </div>
  )
}

export default App
