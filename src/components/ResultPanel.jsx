import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, Calculator, Target } from 'lucide-react'

export default function ResultPanel({ result, currentAlgorithm, isBenchmarking = false }) {
  if (!result) return null

  const { algorithmData } = result

  const renderResultContent = () => {
    switch (currentAlgorithm) {
      case 'closest':
        const { distance, pair, timings } = algorithmData || {}
        
        // Debug logging
        console.log('ResultPanel - closest case:', {
          hasAlgorithmData: !!algorithmData,
          hasTimings: !!timings,
          divideAndConquer: timings?.divideAndConquer,
          bruteForce: timings?.bruteForce,
          timingsType: typeof timings
        })
        
        return (
          <div className="space-y-6">
            {/* Main Result Banner */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-lg p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                <h3 className="text-lg font-bold text-emerald-900">CLOSEST PAIR FOUND</h3>
              </div>
              <div className="text-5xl font-black text-emerald-700 mb-2">
                {distance?.toFixed(4) || '0.0000'} <span className="text-2xl font-semibold">units</span>
              </div>
              <p className="text-sm text-emerald-700 font-medium">Minimum Euclidean Distance</p>
            </div>

            {/* Performance Timings */}
            {(timings || isBenchmarking) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {/* Divide & Conquer Timing Card */}
                <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border-2 border-orange-200 rounded-lg p-3 sm:p-4">
                  <div className="flex items-center gap-2 mb-2 sm:mb-3">
                    <Calculator className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600" />
                    <h4 className="text-sm sm:text-base font-semibold text-orange-900">Divide & Conquer</h4>
                  </div>
                  <div className="space-y-2">
                    {isBenchmarking || (timings?.divideAndConquer === 0 || !timings?.divideAndConquer) ? (
                      <div className="animate-pulse space-y-2">
                        <div className="h-8 sm:h-10 bg-orange-200 rounded w-28 sm:w-32"></div>
                        <div className="h-3 sm:h-4 bg-orange-200 rounded w-40 sm:w-48"></div>
                      </div>
                    ) : (
                      <>
                        <div className="text-2xl sm:text-3xl font-black text-orange-700">
                          {timings.divideAndConquer.toFixed(5)} <span className="text-base sm:text-lg font-semibold">ms</span>
                        </div>
                        <div className="text-xs text-orange-600 italic">
                          (Python backend, best of 5 batches)
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Brute-force Timing Card */}
                <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border-2 border-orange-200 rounded-lg p-3 sm:p-4">
                  <div className="flex items-center gap-2 mb-2 sm:mb-3">
                    <Calculator className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600" />
                    <h4 className="text-sm sm:text-base font-semibold text-orange-900">Brute-force</h4>
                  </div>
                  <div className="space-y-2">
                    {isBenchmarking || (timings?.bruteForce === 0 || !timings?.bruteForce) ? (
                      <div className="animate-pulse space-y-2">
                        <div className="h-8 sm:h-10 bg-orange-200 rounded w-28 sm:w-32"></div>
                        <div className="h-3 sm:h-4 bg-orange-200 rounded w-40 sm:w-48"></div>
                      </div>
                    ) : (
                      <>
                        <div className="text-2xl sm:text-3xl font-black text-orange-700">
                          {timings.bruteForce.toFixed(5)} <span className="text-base sm:text-lg font-semibold">ms</span>
                        </div>
                        <div className="text-xs text-orange-600 italic">
                          (Python backend, best of 5 batches)
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Points Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 sm:p-4">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Target className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
                  <h4 className="text-sm sm:text-base font-semibold text-slate-900">Point 1</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">X Coordinate:</span>
                    <span className="font-mono font-bold text-slate-900">{pair[0].x.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Y Coordinate:</span>
                    <span className="font-mono font-bold text-slate-900">{pair[0].y.toFixed(2)}</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-300">
                    <span className="font-mono text-sm bg-slate-200 px-3 py-1 rounded">
                      ({pair[0].x.toFixed(2)}, {pair[0].y.toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 sm:p-4">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Target className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
                  <h4 className="text-sm sm:text-base font-semibold text-slate-900">Point 2</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">X Coordinate:</span>
                    <span className="font-mono font-bold text-slate-900">{pair[1].x.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Y Coordinate:</span>
                    <span className="font-mono font-bold text-slate-900">{pair[1].y.toFixed(2)}</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-300">
                    <span className="font-mono text-sm bg-slate-200 px-3 py-1 rounded">
                      ({pair[1].x.toFixed(2)}, {pair[1].y.toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Distance Calculation */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <Calculator className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                <h4 className="text-sm sm:text-base font-semibold text-blue-900">Distance Formula</h4>
              </div>
              <div className="font-mono text-xs sm:text-sm bg-white border border-blue-200 rounded p-2 sm:p-3 text-center overflow-x-auto">
                <div className="text-blue-700 mb-2">Euclidean Distance:</div>
                <div className="text-base font-semibold text-blue-900">
                  √[({pair[1].x.toFixed(2)} - {pair[0].x.toFixed(2)})² + ({pair[1].y.toFixed(2)} - {pair[0].y.toFixed(2)})²]
                </div>
                <div className="text-blue-700 mt-2">
                  = √[{Math.pow(pair[1].x - pair[0].x, 2).toFixed(4)} + {Math.pow(pair[1].y - pair[0].y, 2).toFixed(4)}]
                </div>
                <div className="text-blue-700 mt-2">
                  = √{(Math.pow(pair[1].x - pair[0].x, 2) + Math.pow(pair[1].y - pair[0].y, 2)).toFixed(4)}
                </div>
                <div className="text-lg font-bold text-blue-900 mt-2">
                  = {distance.toFixed(4)} units
                </div>
              </div>
            </div>
          </div>
        )

      case 'karatsuba':
        const { num1: karaNum1, num2: karaNum2, result: karaResult } = algorithmData
        return (
          <div className="space-y-4 sm:space-y-6">
            {/* Main Result Banner */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-lg p-4 sm:p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-2 sm:mb-3">
                <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
                <h3 className="text-base sm:text-lg font-bold text-emerald-900">MULTIPLICATION COMPLETE</h3>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-700 mb-2 break-all">
                {karaResult.length > 50 ? karaResult.substring(0, 50) + '...' : karaResult}
              </div>
              <p className="text-xs sm:text-sm text-emerald-700 font-medium">
                {karaResult.length} digits • Karatsuba Algorithm
              </p>
            </div>

            {/* Input Numbers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 sm:p-4">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Calculator className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
                  <h4 className="text-sm sm:text-base font-semibold text-slate-900">Number 1</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs sm:text-sm text-slate-600">Length:</span>
                    <span className="font-mono font-bold text-xs sm:text-sm text-slate-900">{karaNum1.length} digits</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-300">
                    <div className="font-mono text-xs bg-white border border-slate-200 rounded p-2 break-all max-h-20 overflow-y-auto">
                      {karaNum1}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 sm:p-4">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Calculator className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
                  <h4 className="text-sm sm:text-base font-semibold text-slate-900">Number 2</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs sm:text-sm text-slate-600">Length:</span>
                    <span className="font-mono font-bold text-xs sm:text-sm text-slate-900">{karaNum2.length} digits</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-300">
                    <div className="font-mono text-xs bg-white border border-slate-200 rounded p-2 break-all max-h-20 overflow-y-auto">
                      {karaNum2}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full Result */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600" />
                <h4 className="text-sm sm:text-base font-semibold text-indigo-900">Complete Result</h4>
              </div>
              <div className="font-mono text-xs bg-white border border-indigo-200 rounded p-2 sm:p-3 break-all max-h-40 overflow-y-auto">
                {karaResult}
              </div>
              <div className="mt-2 text-xs sm:text-sm text-indigo-700">
                <strong>Algorithm:</strong> Karatsuba (Optimized Divide & Conquer) • <strong>Time:</strong> O(n^1.585)
              </div>
            </div>
          </div>
        )

      default:
        return <p className="text-muted-foreground">No result to display.</p>
    }
  }

  return (
    <Card className="border-2 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2">
        <CardTitle className="text-xl font-bold tracking-tight flex items-center gap-2">
          <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          FINAL RESULT
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {renderResultContent()}
      </CardContent>
    </Card>
  )
}
