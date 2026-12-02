import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-gray-900 text-gray-0">
      <h1 className="text-5xl font-bold tracking-tight">Bun + React + Vite</h1>
      <p className="text-gray-300">Tailwind CSS is ready with ForeSite colours.</p>
      <button
        type="button"
        className="rounded-lg bg-blue-500 px-5 py-2.5 font-medium text-gray-0 transition-colors hover:bg-blue-400"
        onClick={() => setCount((count) => count + 1)}
      >
        Count is {count}
      </button>
    </div>
  )
}

export default App
