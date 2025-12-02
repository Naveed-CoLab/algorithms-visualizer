import { useEffect, useRef } from 'react'
import { 
  visualizeClosestPairStep,
  visualizeKaratsuba,
  visualizeRecursionTree
} from '@/utils/visualizations'

export function useVisualization(currentAlgorithm, steps, currentStep, loadedData, result, recursionTree) {
  const canvasRef = useRef(null)
  const treeCanvasRef = useRef(null)

  const updateVisualization = () => {
    if (!canvasRef.current || steps.length === 0) return

    const step = steps[currentStep]
    if (!step) return

    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    console.log('updateVisualization called:', {
      algorithm: currentAlgorithm,
      step: step.title,
      hasResult: !!result,
      hasAlgorithmData: !!result?.algorithmData,
      pair: result?.algorithmData?.pair,
      distance: result?.algorithmData?.distance
    })

    switch(currentAlgorithm) {
      case 'closest':
        if (result?.algorithmData) {
          visualizeClosestPairStep(ctx, step, result.algorithmData, canvasRef.current.width, canvasRef.current.height)
        } else {
          console.log('No result or algorithmData available for closest pair visualization')
        }
        break
      case 'karatsuba':
        if (result?.algorithmData) {
          visualizeKaratsuba(ctx, result.algorithmData, canvasRef.current.width, canvasRef.current.height)
        }
        break
    }
  }

  useEffect(() => {
    if (canvasRef.current) {
      // Set canvas size based on algorithm
      if (currentAlgorithm === 'closest') {
        canvasRef.current.width = 550
        canvasRef.current.height = 500
      } else if (currentAlgorithm === 'karatsuba') {
        canvasRef.current.width = 700
        canvasRef.current.height = 650
      }
      updateVisualization()
    }
  }, [currentStep, steps, result, currentAlgorithm])

  useEffect(() => {
    if (currentAlgorithm === 'closest' && recursionTree && treeCanvasRef.current) {
      // Calculate appropriate canvas size based on tree depth
      function getTreeDepth(node) {
        if (!node || !node.children || node.children.length === 0) return 1
        return 1 + Math.max(...node.children.map(getTreeDepth))
      }
      
      const treeDepth = getTreeDepth(recursionTree)
      
      // For hierarchical view, canvas size based on depth
      const canvasWidth = 1200
      const canvasHeight = Math.max(600, Math.min(1000, treeDepth * 100))
      
      // Draw recursion tree in a separate container with zoom controls
      const container = document.createElement('div')
      container.className = 'relative w-full flex justify-center'
      
      const treeCanvas = document.createElement('canvas')
      treeCanvas.width = canvasWidth
      treeCanvas.height = canvasHeight
      treeCanvas.className = 'rounded-lg border bg-white'
      treeCanvas.style.display = 'block'
      const treeCtx = treeCanvas.getContext('2d')
      
      if (treeCtx) {
        visualizeRecursionTree(treeCtx, recursionTree, treeCanvas.width, treeCanvas.height)
      }
      
      // Add zoom controls
      const controlsDiv = document.createElement('div')
      controlsDiv.className = 'absolute top-2 right-2 flex gap-2'
      
      const zoomInBtn = document.createElement('button')
      zoomInBtn.className = 'bg-white/90 px-3 py-1 rounded-md text-xs border hover:bg-gray-50 font-semibold'
      zoomInBtn.textContent = 'Zoom In'
      
      const zoomOutBtn = document.createElement('button')
      zoomOutBtn.className = 'bg-white/90 px-3 py-1 rounded-md text-xs border hover:bg-gray-50 font-semibold'
      zoomOutBtn.textContent = 'Zoom Out'
      
      const resetBtn = document.createElement('button')
      resetBtn.className = 'bg-white/90 px-3 py-1 rounded-md text-xs border hover:bg-gray-50 font-semibold'
      resetBtn.textContent = 'Reset'
      
      let scale = 1
      
      const updateZoom = (newScale) => {
        scale = Math.max(0.2, Math.min(3, newScale))
        treeCanvas.style.transform = `scale(${scale})`
        treeCanvas.style.transformOrigin = 'top center'
        treeCanvas.style.transition = 'transform 0.2s ease-out'
      }
      
      zoomInBtn.addEventListener('click', () => updateZoom(scale * 1.2))
      zoomOutBtn.addEventListener('click', () => updateZoom(scale * 0.8))
      resetBtn.addEventListener('click', () => updateZoom(1))
      
      // Mouse wheel zoom
      treeCanvas.addEventListener('wheel', (e) => {
        e.preventDefault()
        const delta = e.deltaY > 0 ? 0.9 : 1.1
        updateZoom(scale * delta)
      })
      
      controlsDiv.appendChild(zoomOutBtn)
      controlsDiv.appendChild(resetBtn)
      controlsDiv.appendChild(zoomInBtn)
      
      container.appendChild(treeCanvas)
      container.appendChild(controlsDiv)
      
      treeCanvasRef.current.innerHTML = ''
      treeCanvasRef.current.appendChild(container)
    }
  }, [recursionTree, currentAlgorithm])

  return {
    canvasRef,
    treeCanvasRef,
    updateVisualization
  }
}

