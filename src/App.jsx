import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, PlayCircle } from 'lucide-react'
import Header from './components/Header'
import VisualizationCanvas from './components/VisualizationCanvas'
import StepsPanel from './components/StepsPanel'
import ResultPanel from './components/ResultPanel'
import Footer from './components/Footer'
import { useAlgorithm } from './hooks/useAlgorithm'
import { useVisualization } from './hooks/useVisualization'

function App() {
  const [currentAlgorithm, setCurrentAlgorithm] = useState('')
  const [currentDataset, setCurrentDataset] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  
  const {
    steps,
    currentStep,
    setCurrentStep,
    loadedData,
    result,
    recursionTree,
    isBenchmarking,
    loadDatasets,
    runAlgorithm,
    resetAlgorithm
  } = useAlgorithm(currentAlgorithm, currentDataset)

  const {
    canvasRef,
    treeCanvasRef,
    updateVisualization
  } = useVisualization(currentAlgorithm, steps, currentStep, loadedData, result, recursionTree)

  useEffect(() => {
    if (currentAlgorithm) {
      loadDatasets()
    }
  }, [currentAlgorithm, loadDatasets])

  useEffect(() => {
    updateVisualization()
  }, [currentStep, steps, updateVisualization])

  const handleAlgorithmChange = (value) => {
    setCurrentAlgorithm(value)
    setCurrentDataset('')
    resetAlgorithm()
  }

  const handleDatasetChange = (value) => {
    setCurrentDataset(value)
  }

  const handleStart = () => {
    if (!currentDataset) return
    console.log('Starting algorithm with dataset:', currentDataset)
    runAlgorithm()
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
      setIsPlaying(false)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      setIsPlaying(false)
    }
  }

  const handlePlay = () => {
    setIsPlaying(true)
  }

  const handlePause = () => {
    setIsPlaying(false)
  }

  useEffect(() => {
    if (isPlaying && currentStep < steps.length - 1) {
      const interval = setInterval(() => {
        if (currentStep < steps.length - 1) {
          setCurrentStep(prev => prev + 1)
        } else {
          setIsPlaying(false)
        }
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [isPlaying, currentStep, steps.length])

  const progress = steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header 
        currentAlgorithm={currentAlgorithm}
        onAlgorithmChange={handleAlgorithmChange}
      />
      
      <div className="flex flex-1 max-w-[1600px] mx-auto w-full gap-4 sm:gap-6 lg:gap-8 p-4 sm:p-6 lg:p-8">
        <main className="flex-1 flex flex-col gap-4 sm:gap-6 min-w-0">
          {currentAlgorithm && (
            <Card>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4 flex-1 w-full sm:min-w-[300px]">
                    <label className="text-xs sm:text-sm font-semibold text-muted-foreground whitespace-nowrap pt-2 sm:pt-0">
                      Select Dataset:
                    </label>
                    <Select value={currentDataset} onValueChange={handleDatasetChange}>
                      <SelectTrigger className="flex-1 w-full sm:min-w-[250px]">
                        <SelectValue placeholder="Select a dataset" />
                      </SelectTrigger>
                      <SelectContent>
                        {loadedData?.datasets?.map((dataset, index) => (
                          <SelectItem 
                            key={index} 
                            value={dataset.value}
                          >
                            {dataset.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                    <Button onClick={handleStart} disabled={!currentDataset} className="w-full sm:w-auto">
                      <PlayCircle className="mr-2 h-4 w-4" />
                      <span className="hidden sm:inline">Start Visualization</span>
                      <span className="sm:hidden">Start</span>
                    </Button>
                    <Button variant="outline" onClick={resetAlgorithm} className="w-full sm:w-auto">
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Reset
                    </Button>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 text-xs sm:text-sm">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2">
                          <span className="text-muted-foreground font-medium">Time Complexity:</span>
                          <span className="font-mono font-semibold bg-muted px-2 py-1 rounded text-xs sm:text-sm">
                            {currentAlgorithm === 'closest' ? 'O(n log n)' : 
                             currentAlgorithm === 'karatsuba' ? 'O(n^log₂3) ≈ O(n^1.585)' : '-'}
                          </span>
                        </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2">
                    <span className="text-muted-foreground font-medium">Space Complexity:</span>
                    <span className="font-mono font-semibold bg-muted px-2 py-1 rounded text-xs sm:text-sm">
                      {currentAlgorithm ? 'O(n)' : '-'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

                  {currentAlgorithm === 'closest' && steps.length > 0 ? (
                    <>
                      {/* First row: Scatter plot + Steps side by side */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        <Card className="border-2 flex flex-col">
                          <CardHeader className="pb-2 sm:pb-3 px-4 sm:px-6 pt-4 sm:pt-6">
                            <CardTitle className="text-sm sm:text-base font-semibold">2D Point Scatter Plot</CardTitle>
                          </CardHeader>
                          <CardContent className="flex items-center justify-center p-2 sm:p-4 overflow-x-auto">
                            <div className="flex items-center justify-center w-full">
                              <canvas ref={canvasRef} className="rounded-lg border bg-white max-w-full h-auto" />
                            </div>
                          </CardContent>
                        </Card>

                        <StepsPanel
                          steps={steps}
                          currentStep={currentStep}
                          onStepClick={setCurrentStep}
                        />
                      </div>

                      {/* Second row: Divide & Conquer visualization */}
                      <Card className="border-2 flex flex-col">
                        <CardHeader className="pb-2 sm:pb-3 px-4 sm:px-6 pt-4 sm:pt-6">
                          <CardTitle className="text-sm sm:text-base font-semibold">Divide & Conquer Visualization</CardTitle>
                        </CardHeader>
                        <CardContent className="p-2 sm:p-4 overflow-x-auto">
                          <div ref={treeCanvasRef} className="w-full flex items-center justify-center" />
                        </CardContent>
                      </Card>

                      {result && (
                        <ResultPanel result={result} currentAlgorithm={currentAlgorithm} isBenchmarking={isBenchmarking} />
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex-1 min-h-[400px] sm:min-h-[500px] lg:min-h-[600px]">
                        <VisualizationCanvas
                          canvasRef={canvasRef}
                          treeCanvasRef={treeCanvasRef}
                          currentAlgorithm={currentAlgorithm}
                          hasData={steps.length > 0}
                        />
                      </div>

                      {steps.length > 0 && (
                        <>
                          <Card>
                            <CardContent className="p-4 sm:p-6">
                              <div className="flex items-center justify-center gap-2 sm:gap-4 mb-3 sm:mb-4">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={handlePrevious}
                                  disabled={currentStep === 0}
                                  className="h-9 w-9 sm:h-10 sm:w-10"
                                >
                                  <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                                </Button>
                                {!isPlaying ? (
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={handlePlay}
                                    disabled={currentStep >= steps.length - 1}
                                    className="h-9 w-9 sm:h-10 sm:w-10"
                                  >
                                    <Play className="h-4 w-4 sm:h-5 sm:w-5" />
                                  </Button>
                                ) : (
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={handlePause}
                                    className="h-9 w-9 sm:h-10 sm:w-10"
                                  >
                                    <Pause className="h-4 w-4 sm:h-5 sm:w-5" />
                                  </Button>
                                )}
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={handleNext}
                                  disabled={currentStep >= steps.length - 1}
                                  className="h-9 w-9 sm:h-10 sm:w-10"
                                >
                                  <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                                </Button>
                              </div>
                              
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4">
                                <Progress value={progress} className="flex-1 w-full" />
                                <span className="text-xs sm:text-sm font-mono font-semibold min-w-[80px] text-center sm:text-right">
                                  Step {currentStep + 1} / {steps.length}
                                </span>
                              </div>
                            </CardContent>
                          </Card>

                          <StepsPanel
                            steps={steps}
                            currentStep={currentStep}
                            onStepClick={setCurrentStep}
                          />

                          {result && (
                            <ResultPanel result={result} currentAlgorithm={currentAlgorithm} />
                          )}
                        </>
                      )}
                    </>
                  )}
        </main>
      </div>

      <Footer
        currentStep={steps[currentStep]}
        currentAlgorithm={currentAlgorithm}
      />
    </div>
  )
}

export default App

