// Algorithm utility functions converted from vanilla JS

export function distance(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

export function bruteForceJava(points) {
  let min = Infinity;
  const n = points.length;
  
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dist = distance(points[i], points[j]);
      if (dist < min) {
        min = dist;
      }
    }
  }
  return min;
}

export function stripClosestJava(strip, d) {
  let min = d;
  strip.sort((a, b) => a.y - b.y);
  
  for (let i = 0; i < strip.length; i++) {
    for (let j = i + 1; j < strip.length && (strip[j].y - strip[i].y) < min; j++) {
      const dist = distance(strip[i], strip[j]);
      if (dist < min) {
        min = dist;
      }
    }
  }
  return min;
}

export function findClosestPairPoints(points, minDist) {
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (Math.abs(distance(points[i], points[j]) - minDist) < 0.0001) {
        return [points[i], points[j]];
      }
    }
  }
  return [points[0], points[1]];
}

// Pure version without addStep for accurate timing
export function closestPairRecursivePure(pointsSortedByX) {
  const n = pointsSortedByX.length;
  
  if (n <= 3) {
    return { distance: bruteForceJava(pointsSortedByX) };
  }
  
  const mid = Math.floor(n / 2);
  const midPoint = pointsSortedByX[mid];
  const leftHalf = pointsSortedByX.slice(0, mid);
  const rightHalf = pointsSortedByX.slice(mid);
  
  const dl = closestPairRecursivePure(leftHalf);
  const dr = closestPairRecursivePure(rightHalf);
  
  const d = Math.min(dl.distance, dr.distance);
  
  const strip = [];
  for (let point of pointsSortedByX) {
    if (Math.abs(point.x - midPoint.x) < d) {
      strip.push(point);
    }
  }
  
  const stripMin = stripClosestJava(strip, d);
  const finalDist = Math.min(d, stripMin);
  
  return { distance: finalDist };
}

export function closestPairRecursiveJavaWithTree(pointsSortedByX, treeNode, addStep) {
  const n = pointsSortedByX.length;
  
  if (n <= 3) {
    const dist = bruteForceJava(pointsSortedByX);
    treeNode.label = `${n} points (Base Case)\nDistance: ${dist.toFixed(2)}`;
    treeNode.isLeaf = true;
    addStep('Base Case', 
      `Base case: ${n} points (small enough for brute force)`,
      `For ≤3 points, we use brute force:\nCheck all pairs: ${n === 2 ? '1 pair' : n === 3 ? '3 pairs' : '0 pairs'}\nMinimum distance: ${dist.toFixed(4)}`,
      { n: n, distance: dist.toFixed(4), method: 'Brute Force' });
    return { distance: dist };
  }
  
  const mid = Math.floor(n / 2);
  const midPoint = pointsSortedByX[mid];
  const leftHalf = pointsSortedByX.slice(0, mid);
  const rightHalf = pointsSortedByX.slice(mid);
  
  const leftNode = { id: treeNode.id + '-L', label: `Left: ${leftHalf.length} points`, children: [], depth: treeNode.depth + 1 };
  const rightNode = { id: treeNode.id + '-R', label: `Right: ${rightHalf.length} points`, children: [], depth: treeNode.depth + 1 };
  treeNode.children = [leftNode, rightNode];
  
  addStep('Divide', 
    `Dividing ${n} points at x=${midPoint.x.toFixed(2)}`,
    `Divide Step:\n• Split at midpoint x = ${midPoint.x.toFixed(2)}\n• Left half: ${leftHalf.length} points\n• Right half: ${rightHalf.length} points\n• Recursively solve both halves`,
    { n: n, midX: midPoint.x.toFixed(2), leftCount: leftHalf.length, rightCount: rightHalf.length });
  
  const dl = closestPairRecursiveJavaWithTree(leftHalf, leftNode, addStep);
  const dr = closestPairRecursiveJavaWithTree(rightHalf, rightNode, addStep);
  
  const d = Math.min(dl.distance, dr.distance);
  
  const strip = [];
  for (let point of pointsSortedByX) {
    if (Math.abs(point.x - midPoint.x) < d) {
      strip.push(point);
    }
  }
  
  const stripMin = stripClosestJava(strip, d);
  const finalDist = Math.min(d, stripMin);
  
  treeNode.label = `${n} points\nMin: ${finalDist.toFixed(2)}`;
  
  if (strip.length > 0) {
    addStep('Strip Check', 
      `Checking ${strip.length} points in the strip region`,
      `Combine Step:\n• Minimum from left/right: ${d.toFixed(4)}\n• Check strip: ${strip.length} points within distance ${d.toFixed(4)} of dividing line\n• Final minimum distance: ${finalDist.toFixed(4)}`,
      { stripCount: strip.length, minDist: d.toFixed(4), finalDist: finalDist.toFixed(4) });
  }
  
  return { distance: finalDist };
}

export function addStrings(num1, num2) {
  // Remove leading zeros
  num1 = num1.replace(/^0+/, '') || '0';
  num2 = num2.replace(/^0+/, '') || '0';
  
  // Handle negative numbers
  if (num1.startsWith('-') && num2.startsWith('-')) {
    // Both negative: add magnitudes and negate
    return '-' + addStrings(num1.substring(1), num2.substring(1));
  } else if (num1.startsWith('-')) {
    // num1 negative, num2 positive: subtract |num1| from num2
    return subtractStrings(num2, num1.substring(1));
  } else if (num2.startsWith('-')) {
    // num2 negative, num1 positive: subtract |num2| from num1
    return subtractStrings(num1, num2.substring(1));
  }
  
  // Both positive
  let result = '';
  let carry = 0;
  let i = num1.length - 1;
  let j = num2.length - 1;
  
  while (i >= 0 || j >= 0 || carry > 0) {
    const digit1 = i >= 0 ? parseInt(num1[i]) : 0;
    const digit2 = j >= 0 ? parseInt(num2[j]) : 0;
    
    if (isNaN(digit1) || isNaN(digit2)) {
      console.error('Invalid digit in addStrings:', { num1, num2, digit1, digit2, i, j });
      return '0';
    }
    
    const sum = digit1 + digit2 + carry;
    result = (sum % 10) + result;
    carry = Math.floor(sum / 10);
    i--;
    j--;
  }
  
  return result.replace(/^0+/, '') || '0';
}

export function multiplyByPowerOf10(num, power) {
  // Handle negative numbers
  if (num.startsWith('-')) {
    return '-' + num.substring(1) + '0'.repeat(power);
  }
  return num + '0'.repeat(power);
}

export function subtractStrings(num1, num2) {
  // Remove leading zeros
  num1 = num1.replace(/^0+/, '') || '0';
  num2 = num2.replace(/^0+/, '') || '0';
  
  // Handle negative results
  let isNegative = false;
  
  // Make sure num1 >= num2
  if (num1.length < num2.length || (num1.length === num2.length && num1 < num2)) {
    // Swap and mark as negative
    [num1, num2] = [num2, num1];
    isNegative = true;
  }
  
  let result = '';
  let borrow = 0;
  let i = num1.length - 1;
  let j = num2.length - 1;
  
  while (i >= 0) {
    let digit1 = parseInt(num1[i]);
    let digit2 = j >= 0 ? parseInt(num2[j]) : 0;
    
    digit1 -= borrow;
    
    if (digit1 < digit2) {
      digit1 += 10;
      borrow = 1;
    } else {
      borrow = 0;
    }
    
    result = (digit1 - digit2) + result;
    i--;
    j--;
  }
  
  result = result.replace(/^0+/, '') || '0';
  
  // For Karatsuba, if result is 0, just return '0' without negative sign
  if (result === '0') {
    return '0';
  }
  
  return isNegative ? '-' + result : result;
}

export function multiplyDivideConquer(x, y, depth, addStep) {
  const indent = '  '.repeat(depth);
  
  if (x.length === 1 || y.length === 1) {
    const result = (parseInt(x) * parseInt(y)).toString();
    addStep('Base Case', 
      `${indent}Direct multiplication: ${x} × ${y} = ${result}`);
    return result;
  }
  
  const maxLen = Math.max(x.length, y.length);
  x = x.padStart(maxLen, '0');
  y = y.padStart(maxLen, '0');
  
  const mid = Math.floor(maxLen / 2);
  const xHigh = x.substring(0, maxLen - mid);
  const xLow = x.substring(maxLen - mid);
  const yHigh = y.substring(0, maxLen - mid);
  const yLow = y.substring(maxLen - mid);
  
  addStep('Divide', 
    `${indent}Splitting numbers at position ${mid}`,
    `${x} → High: ${xHigh}, Low: ${xLow}\n${y} → High: ${yHigh}, Low: ${yLow}`);
  
  const z0 = multiplyDivideConquer(xLow, yLow, depth + 1, addStep);
  const z1 = multiplyDivideConquer(xHigh, yLow, depth + 1, addStep);
  const z2 = multiplyDivideConquer(xLow, yHigh, depth + 1, addStep);
  const z3 = multiplyDivideConquer(xHigh, yHigh, depth + 1, addStep);
  
  addStep('Combine', 
    `${indent}Combining results`,
    `z0=${z0}, z1=${z1}, z2=${z2}, z3=${z3}`);
  
  const result = addStrings(
    addStrings(
      multiplyByPowerOf10(z3, 2 * mid),
      multiplyByPowerOf10(addStrings(z1, z2), mid)
    ),
    z0
  );
  
  addStep('Result', 
    `${indent}Final result for ${x} × ${y}`,
    `${result}`);
  
  return result;
}

export function karatsubaMultiply(x, y, depth, addStep) {
  const indent = '  '.repeat(depth);
  
  // Remove leading zeros but keep at least one digit
  x = x.replace(/^0+/, '') || '0';
  y = y.replace(/^0+/, '') || '0';
  
  // Base case: multiply directly when numbers are small enough
  if (x.length <= 2 && y.length <= 2) {
    try {
      const result = (BigInt(x) * BigInt(y)).toString();
      addStep('Base Case', 
        `${indent}Direct multiplication: ${x} × ${y} = ${result}`,
        `Small numbers: multiply directly\n${x} × ${y} = ${result}`,
        { x, y, result });
      return result;
    } catch (e) {
      console.error('BigInt multiplication error:', e);
      return '0';
    }
  }
  
  const maxLen = Math.max(x.length, y.length);
  const n = maxLen % 2 === 0 ? maxLen : maxLen + 1;
  x = x.padStart(n, '0');
  y = y.padStart(n, '0');
  
  const m = Math.floor(n / 2);
  
  const xHigh = x.substring(0, m);
  const xLow = x.substring(m);
  const yHigh = y.substring(0, m);
  const yLow = y.substring(m);
  
  addStep('Split', 
    `${indent}Splitting at position ${m}`,
    `${x} → High: ${xHigh}, Low: ${xLow}\n${y} → High: ${yHigh}, Low: ${yLow}`);
  
  const z0 = karatsubaMultiply(xLow, yLow, depth + 1, addStep);
  addStep('Calculate z0', 
    `${indent}z0 = low × low = ${xLow} × ${yLow} = ${z0}`);
  
  const z2 = karatsubaMultiply(xHigh, yHigh, depth + 1, addStep);
  addStep('Calculate z2', 
    `${indent}z2 = high × high = ${xHigh} × ${yHigh} = ${z2}`);
  
  const xSum = addStrings(xHigh, xLow);
  const ySum = addStrings(yHigh, yLow);
  const z1Temp = karatsubaMultiply(xSum, ySum, depth + 1, addStep);
  
  addStep('Calculate z1', 
    `${indent}z1 = (high + low) × (high + low)`,
    `(${xHigh}+${xLow}) × (${yHigh}+${yLow}) = ${xSum} × ${ySum} = ${z1Temp}`);
  
  // z1 = z1Temp - z2 - z0
  let z1 = subtractStrings(z1Temp, z2);
  z1 = subtractStrings(z1, z0);
  
  addStep('Adjust z1', 
    `${indent}z1 = z1_temp - z2 - z0`,
    `${z1Temp} - ${z2} - ${z0} = ${z1}`);
  
  const result = addStrings(
    addStrings(
      multiplyByPowerOf10(z2, 2 * m),
      multiplyByPowerOf10(z1, m)
    ),
    z0
  );
  
  addStep('Combine (Karatsuba Formula)', 
    `${indent}result = z2×10^${2*m} + z1×10^${m} + z0`,
    `${z2}×10^${2*m} + ${z1}×10^${m} + ${z0} = ${result}`);
  
  return result;
}

