import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Sidebar({ 
  currentAlgorithm, 
  currentDataset, 
  onDatasetChange, 
  loadedData,
  loadDatasets 
}) {
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (currentAlgorithm) {
      loadDatasets()
    }
  }, [currentAlgorithm, loadDatasets])

  const filteredDatasets = loadedData?.datasets?.filter(dataset =>
    dataset.label.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const getComplexity = (algorithm) => {
    switch(algorithm) {
      case 'closest':
        return { time: 'O(n log² n)', space: 'O(n)' }
      case 'multiply':
        return { time: 'O(n²)', space: 'O(n)' }
      case 'karatsuba':
        return { time: 'O(n^1.585)', space: 'O(n)' }
      default:
        return { time: '-', space: '-' }
    }
  }

  const complexity = getComplexity(currentAlgorithm)

  return (
    <aside className="w-80 flex-shrink-0">
      <Card className="sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
        <CardHeader>
          <CardTitle className="text-sm uppercase tracking-wider">Datasets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search datasets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="space-y-1 max-h-[400px] overflow-y-auto">
            {filteredDatasets.length === 0 ? (
              <div className="text-center py-8 text-sm text-muted-foreground italic">
                {currentAlgorithm ? 'No datasets found' : 'Select an algorithm to view datasets'}
              </div>
            ) : (
              filteredDatasets.map((dataset, index) => (
                <div
                  key={index}
                  onClick={() => onDatasetChange(dataset.value)}
                  className={cn(
                    "px-4 py-2 rounded-md text-sm cursor-pointer transition-colors",
                    currentDataset === dataset.value
                      ? "bg-primary/10 text-primary border-l-4 border-primary font-semibold"
                      : "hover:bg-muted"
                  )}
                >
                  {dataset.label}
                </div>
              ))
            )}
          </div>

          {currentAlgorithm && (
            <div className="pt-4 border-t">
              <CardTitle className="text-sm uppercase tracking-wider mb-4">Algorithm Info</CardTitle>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Time Complexity:</span>
                  <span className="font-mono font-semibold bg-muted px-2 py-1 rounded">
                    {complexity.time}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Space Complexity:</span>
                  <span className="font-mono font-semibold bg-muted px-2 py-1 rounded">
                    {complexity.space}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </aside>
  )
}

