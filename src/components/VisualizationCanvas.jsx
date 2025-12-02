import { PlayCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function VisualizationCanvas({ canvasRef, treeCanvasRef, currentAlgorithm, hasData }) {
  if (!currentAlgorithm) {
    return (
      <div className="flex flex-col items-center justify-center text-muted-foreground h-full">
        <PlayCircle className="h-20 w-20 mb-4 opacity-50" />
        <h3 className="text-xl font-semibold mb-2">Select an Algorithm</h3>
        <p className="text-sm">Choose an algorithm from the dropdown above to get started</p>
      </div>
    )
  }

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center text-muted-foreground h-full">
        <PlayCircle className="h-16 w-16 mb-4 opacity-50" />
        <h3 className="text-lg font-semibold mb-2">Ready to Visualize</h3>
        <p className="text-sm">Select a dataset and click &quot;Start Visualization&quot;</p>
      </div>
    )
  }

  // For closest pair: show main visualization and recursion in separate rows
  if (currentAlgorithm === 'closest') {
    return (
      <div className="w-full h-full flex flex-col gap-6">
        {/* First row will be handled by parent - scatter plot + steps */}
        <div ref={canvasRef} data-visualization="scatter" />
        
        {/* Second row - Divide & Conquer visualization */}
        <Card className="border-2 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Divide & Conquer Visualization</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div ref={treeCanvasRef} className="w-full flex items-center justify-center" />
          </CardContent>
        </Card>
      </div>
    )
  }

  // For Karatsuba: show recursion tree/steps
  return (
    <div className="w-full h-full">
      <Card className="border-2 h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            {currentAlgorithm === 'karatsuba' ? 'Karatsuba Recursion Tree (Multiplication Steps)' : 'Visualization'}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center p-4 overflow-auto">
          <div className="w-full h-full flex items-center justify-center">
            <canvas ref={canvasRef} className="rounded-lg border bg-white max-w-full max-h-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
