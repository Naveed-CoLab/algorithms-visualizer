// Helper function for rounded rectangles
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

// Helper to calculate distance
function distance(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2))
}

// Closest Pair Visualization
export function visualizeClosestPairStep(ctx, step, algorithmData, width, height) {
  const { points, pair, distance: minDist } = algorithmData
  
  console.log('Visualizing step:', step.title, 'Pair:', pair, 'Distance:', minDist)
  
  if (pair && pair.length === 2) {
    console.log('Pair details:', {
      point1: pair[0],
      point2: pair[1],
      stepTitle: step.title
    })
  }
  
  // Clear with white background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  
  // Find bounds
  const xValues = points.map(p => p.x)
  const yValues = points.map(p => p.y)
  const minX = Math.min(...xValues)
  const maxX = Math.max(...xValues)
  const minY = Math.min(...yValues)
  const maxY = Math.max(...yValues)
  
  const padding = 50
  const plotWidth = width - 2 * padding
  const plotHeight = height - 2 * padding
  const scaleX = plotWidth / (maxX - minX || 1)
  const scaleY = plotHeight / (maxY - minY || 1)
  
  const toCanvasX = (x) => padding + (x - minX) * scaleX
  const toCanvasY = (y) => height - padding - (y - minY) * scaleY
  
  // Draw light grid
  ctx.strokeStyle = '#e5e7eb'
  ctx.lineWidth = 1
  const gridLines = 8
  for (let i = 0; i <= gridLines; i++) {
    const x = padding + plotWidth * i / gridLines
    const y = padding + plotHeight * i / gridLines
    
    ctx.beginPath()
    ctx.moveTo(x, padding)
    ctx.lineTo(x, height - padding)
    ctx.stroke()
    
    ctx.beginPath()
    ctx.moveTo(padding, y)
    ctx.lineTo(width - padding, y)
    ctx.stroke()
  }
  
  // Draw axes
  ctx.strokeStyle = '#374151'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(padding, padding)
  ctx.lineTo(padding, height - padding)
  ctx.lineTo(width - padding, height - padding)
  ctx.stroke()
  
  // Determine which points are the closest pair
  // Always show the pair if it exists (since we pass it through all steps once found)
  const closestPairIds = pair && pair.length === 2 ? [
    `${pair[0].x}_${pair[0].y}`,
    `${pair[1].x}_${pair[1].y}`
  ] : []
  
  console.log('Closest pair IDs:', closestPairIds)
  
  // Draw all points
  points.forEach((point) => {
    const x = toCanvasX(point.x)
    const y = toCanvasY(point.y)
    const pointId = `${point.x}_${point.y}`
    const isClosestPair = closestPairIds.includes(pointId)
    
    if (isClosestPair) {
      // Draw glow for closest pair points
      ctx.beginPath()
      ctx.arc(x, y, 10, 0, 2 * Math.PI)
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'
      ctx.fill()
      
      // Draw closest pair point in red
      ctx.beginPath()
      ctx.arc(x, y, 6, 0, 2 * Math.PI)
      ctx.fillStyle = '#ef4444'
      ctx.fill()
      
      ctx.strokeStyle = '#991b1b'
      ctx.lineWidth = 2
      ctx.stroke()
    } else {
      // Draw regular points in black/dark gray
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, 2 * Math.PI)
      ctx.fillStyle = '#1f2937'
      ctx.fill()
      
      ctx.strokeStyle = '#111827'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  })
  
  // Draw connecting line and labels for closest pair
  if (pair && pair.length === 2) {
    const p1 = pair[0]
    const p2 = pair[1]
    
    const x1 = toCanvasX(p1.x)
    const y1 = toCanvasY(p1.y)
    const x2 = toCanvasX(p2.x)
    const y2 = toCanvasY(p2.y)
    
    // Draw connecting line
    ctx.strokeStyle = '#ef4444'
    ctx.lineWidth = 3
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    ctx.setLineDash([])
    
    // Draw distance label - positioned away from points
    const midX = (x1 + x2) / 2
    const midY = (y1 + y2) / 2
    const dist = minDist
    
    // Calculate offset to avoid overlapping with line
    const angle = Math.atan2(y2 - y1, x2 - x1)
    const perpOffset = 35
    const labelOffsetX = -Math.sin(angle) * perpOffset
    const labelOffsetY = Math.cos(angle) * perpOffset
    
    const labelCenterX = midX + labelOffsetX
    const labelCenterY = midY + labelOffsetY
    
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = '#ef4444'
    ctx.lineWidth = 2
    const labelText = `d = ${dist.toFixed(2)}`
    ctx.font = 'bold 13px system-ui, -apple-system, sans-serif'
    const metrics = ctx.measureText(labelText)
    const labelWidth = metrics.width + 16
    const labelHeight = 28
    
    roundRect(ctx, labelCenterX - labelWidth / 2, labelCenterY - labelHeight / 2, labelWidth, labelHeight, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#dc2626'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(labelText, labelCenterX, labelCenterY)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    
    // Point labels with background - positioned to avoid overlap
    const pointLabels = [
      { x: x1, y: y1, point: p1, isLeft: x1 < x2 }, 
      { x: x2, y: y2, point: p2, isLeft: x2 < x1 }
    ]
    
    pointLabels.forEach(({ x, y, point, isLeft }, index) => {
      const labelText = `(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`
      ctx.font = 'bold 11px system-ui, -apple-system, sans-serif'
      const labelMetrics = ctx.measureText(labelText)
      const labelPadding = 5
      
      // Position label to the side of the point (left or right depending on position)
      const offsetX = isLeft ? -labelMetrics.width - labelPadding - 12 : 12
      const offsetY = index === 0 ? -10 : 10 // Alternate vertical position
      
      const labelX = x + offsetX + (isLeft ? 0 : labelPadding)
      const labelY = y + offsetY
      
      // Label background
      ctx.fillStyle = 'rgba(255, 255, 255, 0.98)'
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 1.5
      const rectWidth = labelMetrics.width + labelPadding * 2
      const rectHeight = 20
      roundRect(ctx, labelX - labelPadding, labelY - 12, rectWidth, rectHeight, 4)
      ctx.fill()
      ctx.stroke()
      
      // Label text
      ctx.fillStyle = '#dc2626'
      ctx.textAlign = 'left'
      ctx.fillText(labelText, labelX, labelY)
    })
  }
  
  // Draw title
  ctx.fillStyle = '#111827'
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('Closest Pair of Points', width / 2, 25)
  
  ctx.textAlign = 'left'
}

// Recursion Tree Visualization - Divide & Conquer Timeline
export function visualizeRecursionTree(ctx, root, width, height) {
  if (!root) return
  
  // Clear with white background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  
  // Draw title
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif'
  ctx.fillStyle = '#111827'
  ctx.textAlign = 'center'
  ctx.fillText('Divide & Conquer Visualization', width / 2, 30)
  
  ctx.font = '13px system-ui, -apple-system, sans-serif'
  ctx.fillStyle = '#64748b'
  ctx.fillText('Each level shows how the problem is divided into smaller subproblems', width / 2, 50)
  
  // Draw hierarchical breakdown
  drawDivideConquerLevels(ctx, root, width, height)
}

function calculateTreeLayout(root, width, height) {
  const positions = {}
  const nodeWidth = 75
  const nodeHeight = 38
  const levelHeight = 55
  const paddingTop = 40
  const paddingLeft = 50
  const minSpacing = 10
  
  // Calculate tree depth
  function getDepth(node) {
    if (!node.children || node.children.length === 0) return 1
    return 1 + Math.max(...node.children.map(getDepth))
  }
  
  // Count leaf nodes to estimate width
  function countLeaves(node) {
    if (!node.children || node.children.length === 0) return 1
    return node.children.reduce((sum, child) => sum + countLeaves(child), 0)
  }
  
  // Calculate the width needed for each subtree
  function getTreeWidth(node) {
    if (!node.children || node.children.length === 0) {
      return nodeWidth + minSpacing
    }
    const childWidths = node.children.map(child => getTreeWidth(child))
    const totalWidth = childWidths.reduce((sum, w) => sum + w, 0)
    return Math.max(nodeWidth + minSpacing, totalWidth)
  }
  
  function layoutNode(node, x, y, availableWidth) {
    positions[node.id] = { x, y, width: nodeWidth, height: nodeHeight }
    
    if (node.children && node.children.length > 0) {
      // Calculate how much space each child subtree needs
      const childWidths = node.children.map(child => getTreeWidth(child))
      const totalChildWidth = childWidths.reduce((sum, w) => sum + w, 0)
      
      // Start from the left edge of available space
      let currentX = x - totalChildWidth / 2
      
      node.children.forEach((child, index) => {
        const childWidth = childWidths[index]
        const childX = currentX + childWidth / 2
        const childY = y + levelHeight
        layoutNode(child, childX, childY, childWidth)
        currentX += childWidth
      })
    }
  }
  
  const treeWidth = getTreeWidth(root)
  const leafCount = countLeaves(root)
  
  // Calculate optimal starting position
  // Ensure the tree starts far enough from the left edge
  const optimalStartX = Math.max(paddingLeft + treeWidth / 2, width / 2)
  
  layoutNode(root, optimalStartX, paddingTop, treeWidth)
  return positions
}

function drawTreeRecursive(ctx, node, positions) {
  const pos = positions[node.id]
  if (!pos) return
  
  const x = pos.x
  const y = pos.y
  const w = pos.width
  const h = pos.height
  const radius = 6
  
  // Draw connection lines first (so they appear behind nodes)
  if (node.children && node.children.length > 0) {
    node.children.forEach(child => {
      const childPos = positions[child.id]
      if (childPos) {
        // Draw curved line
        ctx.strokeStyle = '#9ca3af'
        ctx.lineWidth = 2
        
        const startY = y + h / 2
        const endY = childPos.y - childPos.height / 2
        const midY = (startY + endY) / 2
        
        ctx.beginPath()
        ctx.moveTo(x, startY)
        ctx.quadraticCurveTo(x, midY, childPos.x, midY)
        ctx.lineTo(childPos.x, endY)
        ctx.stroke()
      }
    })
  }
  
  // Draw node with rounded rectangle
  if (node.isLeaf) {
    // Leaf node - light background
    ctx.fillStyle = '#f3f4f6'
  } else {
    // Internal node - blue background
    ctx.fillStyle = '#3b82f6'
  }
  
  // Draw rounded rectangle
  roundRect(ctx, x - w/2, y - h/2, w, h, radius)
  ctx.fill()
  
  // Draw border
  ctx.strokeStyle = node.isLeaf ? '#d1d5db' : '#1e40af'
  ctx.lineWidth = 1.5
  roundRect(ctx, x - w/2, y - h/2, w, h, radius)
  ctx.stroke()
  
  // Draw text with truncation for long labels
  ctx.fillStyle = node.isLeaf ? '#111827' : '#ffffff'
  ctx.font = 'bold 8px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lines = node.label.split('\n')
  const lineHeight = 10
  const totalHeight = (lines.length - 1) * lineHeight
  
  lines.forEach((line, i) => {
    // Truncate if too long
    const maxWidth = w - 8
    let displayLine = line
    if (ctx.measureText(line).width > maxWidth) {
      while (ctx.measureText(displayLine + '...').width > maxWidth && displayLine.length > 0) {
        displayLine = displayLine.slice(0, -1)
      }
      displayLine += '...'
    }
    ctx.fillText(displayLine, x, y - totalHeight/2 + i * lineHeight)
  })
  
  // Draw children recursively
  if (node.children && node.children.length > 0) {
    node.children.forEach(child => {
      drawTreeRecursive(ctx, child, positions)
    })
  }
}

// Karatsuba Multiplication Visualization
export function visualizeKaratsuba(ctx, algorithmData, width, height) {
  const { num1, num2, result } = algorithmData
  
  // Clear with white background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  
  // Title
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif'
  ctx.fillStyle = '#111827'
  ctx.textAlign = 'center'
  ctx.fillText('Karatsuba Multiplication Visualization', width / 2, 40)
  
  const centerX = width / 2
  let currentY = 80
  
  // Truncate long numbers for display
  const displayNum1 = num1.length > 30 ? num1.substring(0, 30) + '...' : num1
  const displayNum2 = num2.length > 30 ? num2.substring(0, 30) + '...' : num2
  
  // Original problem section
  ctx.fillStyle = '#64748b'
  ctx.font = '600 13px system-ui, -apple-system, sans-serif'
  ctx.fillText('Input Numbers:', centerX, currentY)
  currentY += 30
  
  drawCompactBox(ctx, centerX, currentY, `${displayNum1} × ${displayNum2}`, '#3b82f6', '#ffffff')
  currentY += 55
  
  // Split visualization
  const maxLen = Math.max(num1.length, num2.length)
  const n = maxLen % 2 === 0 ? maxLen : maxLen + 1
  const m = Math.floor(n / 2)
  
  const x1 = num1.padStart(n, '0')
  const y1 = num2.padStart(n, '0')
  
  const xHigh = x1.substring(0, m)
  const xLow = x1.substring(m)
  const yHigh = y1.substring(0, m)
  const yLow = y1.substring(m)
  
  // Display splits (truncated)
  const dispXHigh = xHigh.length > 15 ? xHigh.substring(0, 15) + '...' : xHigh
  const dispXLow = xLow.length > 15 ? xLow.substring(0, 15) + '...' : xLow
  const dispYHigh = yHigh.length > 15 ? yHigh.substring(0, 15) + '...' : yHigh
  const dispYLow = yLow.length > 15 ? yLow.substring(0, 15) + '...' : yLow
  
  ctx.fillStyle = '#64748b'
  ctx.font = '600 13px system-ui, -apple-system, sans-serif'
  ctx.fillText('Divide Step (split at position ' + m + '):', centerX, currentY)
  currentY += 35
  
  // Split into two columns
  const col1 = centerX - 180
  const col2 = centerX + 180
  
  drawCompactBox(ctx, col1, currentY, `X_high = ${dispXHigh}`, '#6366f1', '#ffffff')
  drawCompactBox(ctx, col2, currentY, `Y_high = ${dispYHigh}`, '#6366f1', '#ffffff')
  currentY += 45
  
  drawCompactBox(ctx, col1, currentY, `X_low = ${dispXLow}`, '#8b5cf6', '#ffffff')
  drawCompactBox(ctx, col2, currentY, `Y_low = ${dispYLow}`, '#8b5cf6', '#ffffff')
  currentY += 65
  
  // Karatsuba 3 recursive calls
  ctx.fillStyle = '#64748b'
  ctx.font = '600 13px system-ui, -apple-system, sans-serif'
  ctx.fillText('Three Recursive Multiplications:', centerX, currentY)
  currentY += 35
  
  drawCompactBox(ctx, centerX, currentY, `z₀ = X_low × Y_low`, '#10b981', '#ffffff')
  currentY += 45
  
  drawCompactBox(ctx, centerX, currentY, `z₂ = X_high × Y_high`, '#f59e0b', '#ffffff')
  currentY += 45
  
  drawCompactBox(ctx, centerX, currentY, `z₁ = (X_high + X_low) × (Y_high + Y_low) - z₂ - z₀`, '#ef4444', '#ffffff')
  currentY += 65
  
  // Final formula
  ctx.fillStyle = '#64748b'
  ctx.font = '600 13px system-ui, -apple-system, sans-serif'
  ctx.fillText('Combine Step:', centerX, currentY)
  currentY += 30
  
  ctx.font = '600 12px system-ui, -apple-system, sans-serif'
  ctx.fillStyle = '#1f2937'
  ctx.fillText(`Result = z₂ × 10^${2*m} + z₁ × 10^${m} + z₀`, centerX, currentY)
  currentY += 45
  
  // Result
  const displayResult = result.length > 40 ? result.substring(0, 40) + '...' : result
  drawCompactBox(ctx, centerX, currentY, `Result = ${displayResult}`, '#059669', '#ffffff')
}

function drawCompactBox(ctx, x, y, text, bgColor, textColor) {
  ctx.font = 'bold 11px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  const metrics = ctx.measureText(text)
  const width = Math.min(metrics.width + 24, 400)
  const height = 32
  const radius = 6
  
  // Draw rounded rectangle
  roundRect(ctx, x - width/2, y - height/2, width, height, radius)
  ctx.fillStyle = bgColor
  ctx.fill()
  
  // Draw border
  ctx.strokeStyle = bgColor
  ctx.lineWidth = 2
  roundRect(ctx, x - width/2, y - height/2, width, height, radius)
  ctx.stroke()
  
  // Draw text (truncate if needed)
  let displayText = text
  if (ctx.measureText(text).width > width - 16) {
    while (ctx.measureText(displayText + '...').width > width - 16 && displayText.length > 0) {
      displayText = displayText.slice(0, -1)
    }
    displayText += '...'
  }
  
  ctx.fillStyle = textColor
  ctx.textBaseline = 'middle'
  ctx.fillText(displayText, x, y)
  
  ctx.textAlign = 'left'
}

// Draw Divide & Conquer as hierarchical levels
function drawDivideConquerLevels(ctx, root, width, height) {
  const startY = 80
  const levelHeight = 95
  const padding = 30
  
  // Get all levels of the tree
  function getLevels(node, level = 0, levels = []) {
    if (!levels[level]) levels[level] = []
    levels[level].push(node)
    
    if (node.children && node.children.length > 0) {
      node.children.forEach(child => getLevels(child, level + 1, levels))
    }
    return levels
  }
  
  const levels = getLevels(root)
  const maxNodesInLevel = Math.max(...levels.map(level => level.length))
  
  levels.forEach((levelNodes, levelIndex) => {
    const y = startY + levelIndex * levelHeight
    const nodeCount = levelNodes.length
    const availableWidth = width - 2 * padding
    
    // Calculate box width dynamically to prevent overlap
    const boxWidth = Math.min(130, (availableWidth - (nodeCount - 1) * 15) / nodeCount)
    const spacing = Math.max(boxWidth + 15, availableWidth / (nodeCount + 1))
    
    // Draw level label
    ctx.fillStyle = '#64748b'
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(`Level ${levelIndex}`, 10, y + 10)
    
    // Draw level info
    if (levelIndex === 0) {
      ctx.fillText('(Original Problem)', 10, y + 25)
    } else if (levelIndex === levels.length - 1) {
      ctx.fillText('(Base Cases)', 10, y + 25)
    } else {
      ctx.fillText(`(${nodeCount} Subproblems)`, 10, y + 25)
    }
    
    levelNodes.forEach((node, index) => {
      const x = padding + (index + 1) * spacing
      
      // Determine color based on level and whether it's a leaf
      let bgColor, borderColor, textColor
      if (node.isLeaf) {
        bgColor = '#10b981' // Green for base cases
        borderColor = '#059669'
        textColor = '#ffffff'
      } else if (levelIndex === 0) {
        bgColor = '#3b82f6' // Blue for root
        borderColor = '#1e40af'
        textColor = '#ffffff'
      } else {
        // Gradient from blue to green
        const ratio = levelIndex / (levels.length - 1)
        const r = Math.floor(59 + ratio * (16 - 59))
        const g = Math.floor(130 + ratio * (185 - 130))
        const b = Math.floor(246 + ratio * (129 - 246))
        bgColor = `rgb(${r}, ${g}, ${b})`
        borderColor = `rgb(${Math.floor(r * 0.7)}, ${Math.floor(g * 0.7)}, ${Math.floor(b * 0.7)})`
        textColor = '#ffffff'
      }
      
      // Use calculated box width
      const boxHeight = 58
      
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)'
      roundRect(ctx, x - boxWidth/2 + 2, y + 2, boxWidth, boxHeight, 6)
      ctx.fill()
      
      // Box
      ctx.fillStyle = bgColor
      roundRect(ctx, x - boxWidth/2, y, boxWidth, boxHeight, 6)
      ctx.fill()
      
      ctx.strokeStyle = borderColor
      ctx.lineWidth = 1.5
      roundRect(ctx, x - boxWidth/2, y, boxWidth, boxHeight, 6)
      ctx.stroke()
      
      // Text
      ctx.fillStyle = textColor
      ctx.font = 'bold 8.5px system-ui, -apple-system, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      
      const lines = node.label.split('\n')
      const lineHeight = 11
      const totalHeight = (lines.length - 1) * lineHeight
      
      lines.forEach((line, i) => {
        const maxWidth = boxWidth - 10
        let displayLine = line
        if (ctx.measureText(line).width > maxWidth) {
          while (ctx.measureText(displayLine + '...').width > maxWidth && displayLine.length > 0) {
            displayLine = displayLine.slice(0, -1)
          }
          displayLine += '...'
        }
        ctx.fillText(displayLine, x, y + boxHeight/2 - totalHeight/2 + i * lineHeight)
      })
      
      // Draw connection lines to children in next level
      if (node.children && node.children.length > 0 && levelIndex < levels.length - 1) {
        const nextLevel = levels[levelIndex + 1]
        const nextY = y + levelHeight
        
        node.children.forEach(child => {
          const childIndex = nextLevel.indexOf(child)
          if (childIndex >= 0) {
            const childX = padding + (childIndex + 1) * Math.min(availableWidth / (nextLevel.length + 1), 150)
            
            // Draw curved connection
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)'
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(x, y + boxHeight)
            
            // Bezier curve for smooth connection
            const midY = y + levelHeight / 2
            ctx.bezierCurveTo(
              x, midY,
              childX, midY,
              childX, nextY
            )
            ctx.stroke()
          }
        })
      }
    })
  })
  
  // Draw legend
  const legendY = height - 40
  const legendX = width - 300
  
  ctx.font = 'bold 11px system-ui, -apple-system, sans-serif'
  ctx.fillStyle = '#374151'
  ctx.textAlign = 'left'
  ctx.fillText('Legend:', legendX, legendY)
  
  // Original problem
  ctx.fillStyle = '#3b82f6'
  roundRect(ctx, legendX, legendY + 5, 20, 20, 3)
  ctx.fill()
  ctx.fillStyle = '#374151'
  ctx.font = '10px system-ui, -apple-system, sans-serif'
  ctx.fillText('Original Problem', legendX + 25, legendY + 17)
  
  // Subproblems
  ctx.fillStyle = '#6366f1'
  roundRect(ctx, legendX + 130, legendY + 5, 20, 20, 3)
  ctx.fill()
  ctx.fillText('Subproblems', legendX + 155, legendY + 17)
  
  // Base cases
  ctx.fillStyle = '#10b981'
  roundRect(ctx, legendX + 230, legendY + 5, 20, 20, 3)
  ctx.fill()
  ctx.fillText('Base Cases', legendX + 255, legendY + 17)
}

export { distance }
