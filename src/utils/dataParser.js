// Data parsing utilities

export function parseClosestPairData(text) {
  const lines = text.trim().split('\n');
  const allDatasets = [];
  
  for (let line of lines) {
    line = line.trim();
    if (line.startsWith('#') || line.length === 0) {
      continue;
    }
    
    const pointStrings = line.split(';');
    const dataset = [];
    
    for (let pointStr of pointStrings) {
      pointStr = pointStr.trim();
      if (!pointStr) continue;
      
      const coords = pointStr.split(',');
      if (coords.length === 2) {
        const x = parseFloat(coords[0].trim());
        const y = parseFloat(coords[1].trim());
        dataset.push({ x, y });
      }
    }
    
    if (dataset.length > 0) {
      allDatasets.push(dataset);
    }
  }
  
  return allDatasets;
}

export function parseKaratsubaData(text) {
  const lines = text.trim().split('\n');
  const allTestCases = [];
  
  for (let line of lines) {
    line = line.trim();
    if (line.startsWith('#') || line.length === 0) {
      continue;
    }
    
    const numbers = line.split(/\s+/);
    if (numbers.length === 2) {
      allTestCases.push({
        num1: numbers[0].trim(),
        num2: numbers[1].trim()
      });
    }
  }
  
  return allTestCases;
}

export async function loadDatasetFile(fileName) {
  const paths = [
    `./datasets/${fileName}`,
    `datasets/${fileName}`,
    `./${fileName}`,
    fileName
  ];
  
  let lastError = null;
  
  for (const path of paths) {
    try {
      const response = await fetch(path);
      if (response.ok) {
        const text = await response.text();
        if (text && text.trim().length > 0) {
          return text;
        }
      } else {
        lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (e) {
      lastError = e;
      continue;
    }
  }
  
  // Try XMLHttpRequest fallback
  try {
    const text = await loadFileWithXHR(`./datasets/${fileName}`);
    if (text && text.trim().length > 0) {
      return text;
    }
  } catch (e) {
    lastError = e;
  }
  
  try {
    const text = await loadFileWithXHR(`datasets/${fileName}`);
    if (text && text.trim().length > 0) {
      return text;
    }
  } catch (err) {
    lastError = err;
  }
  
  throw new Error(`Cannot load ${fileName}. ${lastError ? lastError.message : 'File not found'}`);
}

function loadFileWithXHR(path) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', path, true);
    xhr.onload = function() {
      if (xhr.status === 200) {
        resolve(xhr.responseText);
      } else {
        reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
      }
    };
    xhr.onerror = function() {
      reject(new Error('Network error'));
    };
    xhr.send();
  });
}

