import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Layers } from 'lucide-react'

export default function Header({ currentAlgorithm, onAlgorithmChange }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container flex flex-col sm:flex-row h-auto sm:h-16 items-start sm:items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 lg:px-8 py-3 sm:py-0">
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Layers className="h-4 w-4 sm:h-6 sm:w-6" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight">Algorithm Visualizer</h1>
            <p className="text-xs sm:text-sm text-muted-foreground">Divide & Conquer Algorithms</p>
          </div>
        </div>
        
        <div className="w-full sm:w-[280px] lg:w-[350px]">
          <Select value={currentAlgorithm} onValueChange={onAlgorithmChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Algorithm" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="closest">Closest Pair of Points (2D)</SelectItem>
              <SelectItem value="karatsuba">Karatsuba (Integer Multiplication)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  )
}
