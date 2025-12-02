// ========================================
// Global Variables
// ========================================

let currentAlgorithm = '';
let currentDataset = '';
let loadedData = null;
let stepsArray = [];
let recursionTree = null;
let canvas, ctx;

// Visualization state for step-by-step playback
let vizState = {
    points: [],
    sortedPoints: [],
    closestPair: null,
    currentDivision: null,
    leftHalf: [],
    rightHalf: [],
    strip: [],
    minDistance: null,
    currentStep: null
};

// DOM Elements - New Structure
const algorithmSelect = document.getElementById('algorithm-select');
const sidebar = document.getElementById('sidebar');
const datasetList = document.getElementById('dataset-list');
const datasetSearch = document.getElementById('dataset-search');
const datasetSelectMain = document.getElementById('dataset-select-main');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const playbackControls = document.getElementById('playback-controls');
const playBtn = document.getElementById('play-btn');
const pauseBtn = document.getElementById('pause-btn');
const nextBtn = document.getElementById('next-btn');
const prevBtn = document.getElementById('prev-btn');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const footerPanel = document.getElementById('footer-panel');
const timeComplexity = document.getElementById('time-complexity');
const spaceComplexity = document.getElementById('space-complexity');
const stepDescription = document.getElementById('step-description');
const variableStates = document.getElementById('variable-states');
const canvasWrapper = document.getElementById('canvas-wrapper');
const stepsContainer = document.getElementById('steps-container');
const resultPanel = document.getElementById('result-panel');
const resultContent = document.getElementById('result-content');

// ========================================
// Event Listeners
// ========================================

algorithmSelect.addEventListener('change', handleAlgorithmChange);
datasetSelectMain.addEventListener('change', handleDatasetChange);
datasetSearch.addEventListener('input', handleDatasetSearch);
startBtn.addEventListener('click', startAlgorithm);
resetBtn.addEventListener('click', resetAlgorithm);
playBtn.addEventListener('click', playVisualization);
pauseBtn.addEventListener('click', pauseVisualization);
nextBtn.addEventListener('click', nextStep);
prevBtn.addEventListener('click', previousStep);

// Initialize canvas
canvas = document.getElementById('visualization-canvas');
ctx = canvas.getContext('2d');

// ========================================
// Algorithm Change Handler
// ========================================

async function handleAlgorithmChange() {
    currentAlgorithm = algorithmSelect.value;
    
    // Reset everything
    resetAlgorithm();
    datasetList.innerHTML = '';
    datasetSelectMain.innerHTML = '<option value="">Select a dataset</option>';
    document.getElementById('playback-bar').style.display = 'none';
    document.getElementById('info-panel').style.display = 'none';
    document.getElementById('control-panel').style.display = 'none';
    document.getElementById('canvas-placeholder').style.display = 'flex';
    document.getElementById('canvas-wrapper').style.display = 'none';
    document.getElementById('steps-panel').style.display = 'none';
    resultPanel.style.display = 'none';
    loadedData = null;
    currentStep = 0;
    
    if (!currentAlgorithm) {
        return;
    }
    
    // Show controls and populate datasets
    document.getElementById('control-panel').style.display = 'block';
    document.getElementById('info-panel').style.display = 'block';
    updateAlgorithmInfo();
    await populateDatasets();
}

// ========================================
// Populate Datasets Based on Algorithm
// ========================================

async function populateDatasets() {
    datasetList.innerHTML = '<div class="dataset-placeholder">Loading datasets...</div>';
    datasetSelectMain.innerHTML = '<option value="">Loading...</option>';
    
    // Check if running from file:// protocol
    if (window.location.protocol === 'file:') {
        datasetList.innerHTML = '<div class="dataset-placeholder">Error: Must use web server</div>';
        datasetSelectMain.innerHTML = '<option value="">Error: Must use web server</option>';
        showError('Cannot load files from file:// protocol.\n\nYou MUST run this from a web server:\n\n1. Open terminal in project folder\n2. Run: python -m http.server 8000\n3. Open: http://localhost:8000\n\nOr use VS Code Live Server extension.');
        return;
    }
    
    let fileName = '';
    
    switch(currentAlgorithm) {
        case 'closest':
            fileName = 'closest_pair_datasets.txt';
            break;
        case 'multiply':
            // Keep multiply datasets as before
            datasetList.innerHTML = '';
            datasetSelectMain.innerHTML = '<option value="">Select a dataset</option>';
            for (let i = 1; i <= 10; i++) {
                const datasetItem = document.createElement('div');
                datasetItem.className = 'dataset-item';
                datasetItem.textContent = `mul_dataset_${i}.txt`;
                datasetItem.addEventListener('click', () => selectDataset(`multiply/mul_dataset_${i}.txt`, i - 1));
                datasetList.appendChild(datasetItem);
                
                const option = document.createElement('option');
                option.value = `multiply/mul_dataset_${i}.txt`;
                option.textContent = `mul_dataset_${i}.txt`;
                datasetSelectMain.appendChild(option);
            }
            return;
        case 'karatsuba':
            fileName = 'karatsuba_datasets.txt';
            break;
    }
    
    // For closest and karatsuba, load the file first to get dataset count
    if (fileName) {
        try {
            const text = await loadDatasetFile(fileName);
            if (!text) {
                throw new Error('File loaded but content is empty');
            }
            
            parseData(text);
            
            // Check if parsing was successful
            if ((currentAlgorithm === 'closest' && (!loadedData || !loadedData.allDatasets || loadedData.allDatasets.length === 0)) ||
                (currentAlgorithm === 'karatsuba' && (!loadedData || !loadedData.allTestCases || loadedData.allTestCases.length === 0))) {
                throw new Error('No datasets found in file');
            }
            
            // Clear and populate
            datasetList.innerHTML = '';
            datasetSelectMain.innerHTML = '<option value="">Select a dataset</option>';
            
            if (currentAlgorithm === 'closest' && loadedData && loadedData.allDatasets) {
                const count = loadedData.allDatasets.length;
                
                // Add individual datasets to sidebar and main dropdown
                for (let i = 0; i < loadedData.allDatasets.length; i++) {
                    const datasetItem = document.createElement('div');
                    datasetItem.className = 'dataset-item';
                    datasetItem.dataset.index = i;
                    datasetItem.textContent = `Dataset ${i + 1} (${loadedData.allDatasets[i].length} points)`;
                    datasetItem.addEventListener('click', () => selectDataset(`${fileName}:${i}`, i));
                    datasetList.appendChild(datasetItem);
                    
                    const option = document.createElement('option');
                    option.value = `${fileName}:${i}`;
                    option.textContent = `Dataset ${i + 1} (${loadedData.allDatasets[i].length} points)`;
                    datasetSelectMain.appendChild(option);
                }
            } else if (currentAlgorithm === 'karatsuba' && loadedData && loadedData.allTestCases) {
                const count = loadedData.allTestCases.length;
                
                // Add individual test cases to sidebar and main dropdown
                for (let i = 0; i < loadedData.allTestCases.length; i++) {
                    const tc = loadedData.allTestCases[i];
                    
                    const datasetItem = document.createElement('div');
                    datasetItem.className = 'dataset-item';
                    datasetItem.dataset.index = i;
                    datasetItem.textContent = `Test Case ${i + 1} (${tc.num1.length} × ${tc.num2.length} digits)`;
                    datasetItem.addEventListener('click', () => selectDataset(`${fileName}:${i}`, i));
                    datasetList.appendChild(datasetItem);
                    
                    const option = document.createElement('option');
                    option.value = `${fileName}:${i}`;
                    option.textContent = `Test Case ${i + 1} (${tc.num1.length} × ${tc.num2.length} digits)`;
                    datasetSelectMain.appendChild(option);
                }
            }
            
            // Show dataset section
        } catch (error) {
            console.error('Error loading datasets:', error);
            datasetList.innerHTML = `<div class="dataset-placeholder">Error: ${error.message}</div>`;
            datasetSelectMain.innerHTML = `<option value="">Error: ${error.message}</option>`;
            showError(`Failed to load ${fileName}. Please ensure:\n1. You are running from a web server (not file://)\n2. The file exists at: datasets/${fileName}\n\nTry: python -m http.server 8000`);
        }
    }
}

// Helper function to select dataset from sidebar
function selectDataset(value, index) {
    datasetSelectMain.value = value;
    currentDataset = value;
    
    // Update active state
    document.querySelectorAll('.dataset-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelectorAll('.dataset-item')[index]?.classList.add('active');
    
    handleDatasetChange();
}

// Helper function to load dataset file
async function loadDatasetFile(fileName) {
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

// ========================================
// Dataset Change Handler
// ========================================

async function handleDatasetChange() {
    currentDataset = datasetSelectMain.value;
    
    if (!currentDataset) {
        document.getElementById('canvas-placeholder').style.display = 'flex';
        document.getElementById('canvas-wrapper').style.display = 'none';
        document.getElementById('playback-bar').style.display = 'none';
        document.getElementById('steps-panel').style.display = 'none';
        resultPanel.style.display = 'none';
        return;
    }
    
    // Update active state in sidebar
    const index = currentDataset.includes(':') ? parseInt(currentDataset.split(':')[1]) : -1;
    document.querySelectorAll('.dataset-item').forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });
    
    // Dataset is selected, ready to run
    document.getElementById('canvas-placeholder').style.display = 'flex';
    document.getElementById('canvas-wrapper').style.display = 'none';
    document.getElementById('playback-bar').style.display = 'none';
    document.getElementById('steps-panel').style.display = 'none';
    resultPanel.style.display = 'none';
}

function handleDatasetSearch() {
    const searchTerm = datasetSearch.value.toLowerCase();
    const items = document.querySelectorAll('.dataset-item');
    
    items.forEach(item => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(searchTerm) ? 'block' : 'none';
    });
}

// Helper function to load file using XMLHttpRequest (fallback)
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

// Helper function to show errors nicely
function showError(message) {
    // Create a nice error message instead of alert
    const errorDiv = document.createElement('div');
    errorDiv.className = 'card';
    errorDiv.style.borderColor = 'var(--destructive)';
    errorDiv.style.backgroundColor = 'rgba(239, 68, 68, 0.05)';
    errorDiv.innerHTML = `
        <div class="card-content">
            <h3 style="color: var(--destructive); margin-bottom: 0.5rem;">Error Loading Dataset</h3>
            <p style="color: var(--muted-foreground); margin-bottom: 1rem;">${message}</p>
            <div style="background: var(--muted); padding: 1rem; border-radius: var(--radius-md); font-family: var(--font-mono); font-size: 0.875rem;">
                <strong>Quick Fix:</strong><br>
                1. Open terminal in project folder<br>
                2. Run: <code>python -m http.server 8000</code><br>
                3. Open: <code>http://localhost:8000</code>
            </div>
        </div>
    `;
    
    // Insert error before the controls card
    const container = document.querySelector('.container');
    const firstCard = container.querySelector('.card');
    container.insertBefore(errorDiv, firstCard);
    
    // Remove error after 10 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 10000);
}

// ========================================
// Parse Data Based on Algorithm Type (Java Logic Conversion)
// ========================================

function parseData(text) {
    const lines = text.trim().split('\n');
    
    switch(currentAlgorithm) {
        case 'closest':
            // Java logic: Skip comments (#) and empty lines
            // Each line is one dataset with points separated by ';'
            // Each point is 'x,y'
            loadedData = [];
            let allDatasets = [];
            
            for (let line of lines) {
                line = line.trim();
                // Skip comments and empty lines (Java: line.trim().startsWith("#") || line.trim().isEmpty())
                if (line.startsWith('#') || line.length === 0) {
                    continue;
                }
                
                // Split by semicolon to get points (Java: line.split(";"))
                const pointStrings = line.split(';');
                const dataset = [];
                
                for (let pointStr of pointStrings) {
                    pointStr = pointStr.trim();
                    if (!pointStr) continue;
                    
                    // Split by comma to get coordinates (Java: pointStr.trim().split(","))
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
            
            // Store all datasets and current dataset index
            loadedData = {
                allDatasets: allDatasets,
                currentIndex: 0 // Will be set when user selects a dataset
            };
            break;
            
        case 'multiply':
            // Two lines: two numbers to multiply
            loadedData = {
                num1: lines[0].trim(),
                num2: lines[1].trim()
            };
            break;
            
        case 'karatsuba':
            // Java logic: Skip comments (#) and empty lines
            // Each line contains two numbers separated by space
            // Java: line.trim().split("\\s+") - split by whitespace
            let allTestCases = [];
            
            for (let line of lines) {
                line = line.trim();
                // Skip comments and empty lines
                if (line.startsWith('#') || line.length === 0) {
                    continue;
                }
                
                // Split by whitespace to get two numbers (Java: line.trim().split("\\s+"))
                const numbers = line.split(/\s+/);
                if (numbers.length === 2) {
                    allTestCases.push({
                        num1: numbers[0].trim(),
                        num2: numbers[1].trim()
                    });
                }
            }
            
            loadedData = {
                allTestCases: allTestCases,
                currentIndex: 0 // Will be set when user selects a dataset
            };
            break;
    }
}

// ========================================
// Algorithm Execution & Playback
// ========================================

function startAlgorithm() {
    // Check if dataset is selected properly
    if (currentAlgorithm === 'closest' && (!loadedData || !loadedData.allDatasets)) {
        showError('Please select a dataset first.');
        return;
    }
    if (currentAlgorithm === 'karatsuba' && (!loadedData || !loadedData.allTestCases)) {
        showError('Please select a test case first.');
        return;
    }
    
    // Reset state
    stepsArray = [];
    currentStep = 0;
    isPlaying = false;
    pauseVisualization();
    
    // Hide placeholder, show canvas
    document.getElementById('canvas-placeholder').style.display = 'none';
    document.getElementById('canvas-wrapper').style.display = 'block';
    
    // Show playback controls
    document.getElementById('playback-bar').style.display = 'flex';
    document.getElementById('steps-panel').style.display = 'block';
    
    // Run appropriate algorithm
    switch(currentAlgorithm) {
        case 'closest':
            runClosestPair();
            break;
        case 'multiply':
            runIntegerMultiplication();
            break;
        case 'karatsuba':
            runKaratsubaMultiplication();
            break;
    }
    
    // Initialize visualization and display
    displaySteps();
    updateVisualization();
    updateProgress();
    updateStepInfo();
}

function resetAlgorithm() {
    pauseVisualization();
    currentStep = 0;
    stepsArray = [];
    canvas.width = 800;
    canvas.height = 500;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.getElementById('playback-bar').style.display = 'none';
    document.getElementById('steps-panel').style.display = 'none';
    resultPanel.style.display = 'none';
    updateProgress();
    updateStepInfo();
    
    // Clear recursion tree canvas
    const treeCanvas = document.getElementById('recursion-tree-canvas');
    if (treeCanvas) {
        treeCanvas.remove();
    }
    const treeTitle = canvasWrapper.querySelector('div');
    if (treeTitle && treeTitle.textContent === 'Recursion Tree') {
        treeTitle.remove();
    }
    
    // Show placeholder if no algorithm selected
    if (!currentAlgorithm) {
        document.getElementById('canvas-placeholder').style.display = 'flex';
        document.getElementById('canvas-wrapper').style.display = 'none';
    }
}

// Playback state
let currentStep = 0;
let isPlaying = false;
let playbackInterval = null;
let playbackSpeed = 1000; // milliseconds per step

function playVisualization() {
    if (stepsArray.length === 0) return;
    
    isPlaying = true;
    playBtn.style.display = 'none';
    pauseBtn.style.display = 'block';
    
    playbackInterval = setInterval(() => {
        if (currentStep < stepsArray.length - 1) {
            currentStep++;
            displaySteps(); // Update active state
            updateVisualization();
            updateProgress();
            updateStepInfo();
        } else {
            pauseVisualization();
        }
    }, playbackSpeed);
}

function pauseVisualization() {
    isPlaying = false;
    playBtn.style.display = 'block';
    pauseBtn.style.display = 'none';
    
    if (playbackInterval) {
        clearInterval(playbackInterval);
        playbackInterval = null;
    }
}

function nextStep() {
    pauseVisualization();
    if (currentStep < stepsArray.length - 1) {
        currentStep++;
        displaySteps(); // Update active state
        updateVisualization();
        updateProgress();
        updateStepInfo();
    }
}

function previousStep() {
    pauseVisualization();
    if (currentStep > 0) {
        currentStep--;
        displaySteps(); // Update active state
        updateVisualization();
        updateProgress();
        updateStepInfo();
    }
}

function updateVisualization() {
    if (stepsArray.length === 0) return;
    
    const step = stepsArray[currentStep];
    if (!step) return;
    
    // Update canvas based on current step and algorithm
    switch(currentAlgorithm) {
        case 'closest':
            visualizeClosestPairStep(step);
            break;
        case 'multiply':
            visualizeMultiplicationStep(step);
            break;
        case 'karatsuba':
            visualizeKaratsubaStep(step);
            break;
    }
}

function updateProgress() {
    if (stepsArray.length === 0) {
        progressFill.style.width = '0%';
        progressText.textContent = 'Step 0 / 0';
        return;
    }
    
    const percentage = ((currentStep + 1) / stepsArray.length) * 100;
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `Step ${currentStep + 1} / ${stepsArray.length}`;
}

function updateStepInfo() {
    if (stepsArray.length === 0 || !stepsArray[currentStep]) {
        stepDescription.textContent = 'Select an algorithm and dataset to begin visualization.';
        variableStates.textContent = '';
        return;
    }
    
    const step = stepsArray[currentStep];
    stepDescription.textContent = step.description || step.title || '';
    
    if (step.variables) {
        variableStates.textContent = Object.entries(step.variables)
            .map(([key, value]) => `${key} = ${value}`)
            .join(' | ');
    } else {
        variableStates.textContent = '';
    }
}

function updateAlgorithmInfo() {
    switch(currentAlgorithm) {
        case 'closest':
            timeComplexity.textContent = 'O(n log² n)';
            spaceComplexity.textContent = 'O(n)';
            break;
        case 'multiply':
            timeComplexity.textContent = 'O(n²)';
            spaceComplexity.textContent = 'O(n)';
            break;
        case 'karatsuba':
            timeComplexity.textContent = 'O(n^1.585)';
            spaceComplexity.textContent = 'O(n)';
            break;
        default:
            timeComplexity.textContent = '-';
            spaceComplexity.textContent = '-';
    }
}

// ========================================
// ALGORITHM 1: Closest Pair of Points
// ========================================

function runClosestPair() {
    // Get the selected dataset
    let points;
    if (loadedData.allDatasets && currentDataset.includes(':')) {
        const index = parseInt(currentDataset.split(':')[1]);
        points = loadedData.allDatasets[index];
    } else if (Array.isArray(loadedData)) {
        points = loadedData;
    } else {
        showError('No dataset selected. Please select a dataset first.');
        return;
    }
    
    // Initialize visualization state
    vizState.points = [...points];
    vizState.sortedPoints = [...points].sort((a, b) => a.x - b.x);
    vizState.closestPair = null;
    vizState.currentDivision = null;
    vizState.leftHalf = [];
    vizState.rightHalf = [];
    vizState.strip = [];
    vizState.minDistance = null;
    
    // Add initial step
    addStep('Initialize', 
        'Starting Closest Pair algorithm with Divide & Conquer approach',
        `Algorithm: Divide & Conquer\nTime Complexity: O(n log² n)\nSpace Complexity: O(n)`,
        { points: points.length, algorithm: 'Divide & Conquer' });
    
    addStep('Load Dataset', 
        `Loaded dataset with ${points.length} points`,
        `Total points: ${points.length}\nFirst 3 points: ${points.slice(0, 3).map(p => `(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`).join(', ')}...`,
        { totalPoints: points.length });
    
    // Sort points by x-coordinate
    addStep('Sort Points', 
        `Sorted ${vizState.sortedPoints.length} points by x-coordinate`,
        `Sorting ensures we can efficiently divide the problem.\nFirst 5 sorted: ${vizState.sortedPoints.slice(0, 5).map(p => `(${p.x.toFixed(1)},${p.y.toFixed(1)})`).join(', ')}...`,
        { sorted: true, count: vizState.sortedPoints.length });
    
    // Benchmark function using "Best of 5 Batches" to get stable, consistent results
    // This approach filters out OS interruptions, garbage collection, and other noise
    // by running multiple batches and taking the minimum (best case) average
    function benchmark(name, fn, data, batchSize = 2000, numBatches = 5) {
        try {
            // Warm up JIT compiler and CPU cache
            fn(data);
            
            let bestAverageTime = Infinity;
            
            console.log(`Benchmarking ${name}...`);
            
            // Run multiple batches and keep the best (fastest) one
            for (let b = 0; b < numBatches; b++) {
                const start = performance.now();
                
                // Run algorithm batchSize times in this batch
                for (let i = 0; i < batchSize; i++) {
                    fn(data);
                }
                
                const end = performance.now();
                const avgTime = (end - start) / batchSize;
                
                // Only keep the fastest batch (ignoring lag spikes from OS interruptions)
                if (avgTime < bestAverageTime && isFinite(avgTime) && avgTime >= 0) {
                    bestAverageTime = avgTime;
                }
                
                console.log(`  Batch ${b + 1}/${numBatches}: ${avgTime.toFixed(5)}ms`);
            }
            
            if (!isFinite(bestAverageTime) || bestAverageTime === Infinity) {
                console.error(`Error: ${name} benchmark failed - no valid batches`);
                return 0;
            }
            
            console.log(`${name}: ${bestAverageTime.toFixed(5)}ms (Best of ${numBatches} batches)`);
            return bestAverageTime;
        } catch (error) {
            console.error(`Error in ${name} benchmark:`, error);
            return 0;
        }
    }

    // Pure D&C function without addStep for timing
    function closestPairRecursivePure(pointsSortedByX) {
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

    // Time Divide & Conquer algorithm (pure version without addStep overhead)
    // Note: Sorting is part of the algorithm, so we include it in timing
    // Using "Best of 5 Batches" approach for stable results
    const dcTime = benchmark('Divide & Conquer', (pts) => {
        const sorted = [...pts].sort((a, b) => a.x - b.x);
        return closestPairRecursivePure(sorted);
    }, points, 2000, 5);
    
    // Time Brute-force algorithm
    // Using "Best of 5 Batches" approach for stable results
    const bfTime = benchmark('Brute Force', bruteForceJava, points, 2000, 5);

    // Now run the actual algorithm with visualization
    recursionTree = { id: 'root', label: `${vizState.sortedPoints.length} points`, children: [], depth: 0 };
    const result = closestPairRecursiveJavaWithTree(vizState.sortedPoints, recursionTree);
    
    // Find the actual pair for visualization
    const pair = findClosestPairPoints(vizState.sortedPoints, result.distance);
    vizState.closestPair = pair;
    vizState.minDistance = result.distance;
    
    // Add final result step
    addStep('Final Result', 
        `Closest pair found with distance ${result.distance.toFixed(4)}`,
        `Point 1: (${pair[0].x.toFixed(2)}, ${pair[0].y.toFixed(2)})\nPoint 2: (${pair[1].x.toFixed(2)}, ${pair[1].y.toFixed(2)})\nDistance: ${result.distance.toFixed(4)} units\n\nPerformance (best of 5 batches):\nD&C: ${dcTime.toFixed(5)} ms\nBrute-force: ${bfTime.toFixed(5)} ms`,
        { distance: result.distance.toFixed(4), point1: `(${pair[0].x}, ${pair[0].y})`, point2: `(${pair[1].x}, ${pair[1].y})` });
    
    // Draw recursion tree
    visualizeRecursionTree();
    
    // Display result with timings
    displayClosestPairResult({ distance: result.distance, pair: pair, timings: { divideAndConquer: dcTime, bruteForce: bfTime } });
    resultPanel.style.display = 'block';
    
    // Show initial visualization
    updateVisualization();
}

// Java algorithm conversion with recursion tree tracking
function closestPairRecursiveJavaWithTree(pointsSortedByX, treeNode) {
    const n = pointsSortedByX.length;
    
    // Base case: use brute force for small arrays (Java: n <= 3)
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
    
    // Divide points into two halves (Java: mid = n / 2)
    const mid = Math.floor(n / 2);
    const midPoint = pointsSortedByX[mid];
    
    const leftHalf = pointsSortedByX.slice(0, mid);
    const rightHalf = pointsSortedByX.slice(mid);
    
    // Create child nodes
    const leftNode = { id: treeNode.id + '-L', label: `Left: ${leftHalf.length} points`, children: [], depth: treeNode.depth + 1 };
    const rightNode = { id: treeNode.id + '-R', label: `Right: ${rightHalf.length} points`, children: [], depth: treeNode.depth + 1 };
    treeNode.children = [leftNode, rightNode];
    
    addStep('Divide', 
        `Dividing ${n} points at x=${midPoint.x.toFixed(2)}`,
        `Divide Step:\n• Split at midpoint x = ${midPoint.x.toFixed(2)}\n• Left half: ${leftHalf.length} points\n• Right half: ${rightHalf.length} points\n• Recursively solve both halves`,
        { n: n, midX: midPoint.x.toFixed(2), leftCount: leftHalf.length, rightCount: rightHalf.length });
    
    // Recursively find smallest distances in both halves
    const dl = closestPairRecursiveJavaWithTree(leftHalf, leftNode);
    const dr = closestPairRecursiveJavaWithTree(rightHalf, rightNode);
    
    // Find the smaller of two distances
    const d = Math.min(dl.distance, dr.distance);
    
    // Build strip of points closer than d to dividing line
    const strip = [];
    for (let point of pointsSortedByX) {
        if (Math.abs(point.x - midPoint.x) < d) {
            strip.push(point);
        }
    }
    
    // Find closest points in strip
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

function bruteForceJava(points) {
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

function stripClosestJava(strip, d) {
    let min = d;
    
    // Sort strip by y-coordinate (Java: strip.sort(Comparator.comparingDouble(p -> p.y)))
    strip.sort((a, b) => a.y - b.y);
    
    // Find the closest points in strip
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

// Helper to find the actual pair of points
function findClosestPairPoints(points, minDist) {
    for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
            if (Math.abs(distance(points[i], points[j]) - minDist) < 0.0001) {
                return [points[i], points[j]];
            }
        }
    }
    // Fallback: return first two points if exact match not found
    return [points[0], points[1]];
}

function closestPairRecursive(points, left, right, depth = 0) {
    const indent = '  '.repeat(depth);
    
    // Base case: 2 or 3 points
    if (right - left <= 2) {
        addStep('Base Case', 
                `${indent}Found base case with ${right - left + 1} points`,
                `Points: ${points.slice(left, right + 1).map(p => `(${p.x},${p.y})`).join(', ')}`);
        return bruteForceClosest(points.slice(left, right + 1));
    }
    
    // Divide
    const mid = Math.floor((left + right) / 2);
    const midPoint = points[mid];
    
    addStep('Divide', 
            `${indent}Dividing at point (${midPoint.x}, ${midPoint.y})`,
            `Left: [${left}..${mid}], Right: [${mid + 1}..${right}]`);
    
    // Recursively find closest in left and right
    const leftResult = closestPairRecursive(points, left, mid, depth + 1);
    const rightResult = closestPairRecursive(points, mid + 1, right, depth + 1);
    
    // Find minimum of the two
    let minDist = Math.min(leftResult.distance, rightResult.distance);
    let minPair = leftResult.distance < rightResult.distance ? leftResult.pair : rightResult.pair;
    
    addStep('Conquer', 
            `${indent}Minimum distance from subproblems: ${minDist.toFixed(2)}`,
            `Left min: ${leftResult.distance.toFixed(2)}, Right min: ${rightResult.distance.toFixed(2)}`);
    
    // Check strip
    const strip = [];
    for (let i = left; i <= right; i++) {
        if (Math.abs(points[i].x - midPoint.x) < minDist) {
            strip.push(points[i]);
        }
    }
    
    if (strip.length > 1) {
        addStep('Strip Check', 
                `${indent}Checking ${strip.length} points in strip around x=${midPoint.x}`,
                `Strip points within distance ${minDist.toFixed(2)}`);
        
        // Sort strip by y
        strip.sort((a, b) => a.y - b.y);
        
        // Check strip for closer pair
        for (let i = 0; i < strip.length; i++) {
            for (let j = i + 1; j < strip.length && (strip[j].y - strip[i].y) < minDist; j++) {
                const dist = distance(strip[i], strip[j]);
                if (dist < minDist) {
                    minDist = dist;
                    minPair = [strip[i], strip[j]];
                    addStep('Update Minimum', 
                            `${indent}Found closer pair in strip!`,
                            `Distance: ${dist.toFixed(2)} between (${strip[i].x},${strip[i].y}) and (${strip[j].x},${strip[j].y})`);
                }
            }
        }
    }
    
    return { distance: minDist, pair: minPair };
}

function bruteForceClosest(points) {
    let minDist = Infinity;
    let minPair = null;
    
    for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
            const dist = distance(points[i], points[j]);
            if (dist < minDist) {
                minDist = dist;
                minPair = [points[i], points[j]];
            }
        }
    }
    
    return { distance: minDist, pair: minPair };
}

function distance(p1, p2) {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

// Step-by-step visualization for closest pair
function visualizeClosestPairStep(step) {
    const points = vizState.sortedPoints;
    const closestPair = vizState.closestPair;
    
    canvas.width = 1000;
    canvas.height = 600;
    
    // Clear with gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGradient.addColorStop(0, '#fafbfc');
    bgGradient.addColorStop(1, '#f8f9fa');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Find bounds
    const xValues = points.map(p => p.x);
    const yValues = points.map(p => p.y);
    const minX = Math.min(...xValues);
    const maxX = Math.max(...xValues);
    const minY = Math.min(...yValues);
    const maxY = Math.max(...yValues);
    
    const padding = 60;
    const scaleX = (canvas.width - 2 * padding) / (maxX - minX || 1);
    const scaleY = (canvas.height - 2 * padding) / (maxY - minY || 1);
    
    // Helper function to convert point to canvas coordinates
    const toCanvasX = (x) => padding + (x - minX) * scaleX;
    const toCanvasY = (y) => canvas.height - padding - (y - minY) * scaleY;
    
    // Draw modern grid
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 4]);
    for (let i = 0; i <= 10; i++) {
        const x = padding + (canvas.width - 2 * padding) * i / 10;
        const y = padding + (canvas.height - 2 * padding) * i / 10;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, canvas.height - padding);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
    }
    ctx.setLineDash([]);
    
    // Draw axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.moveTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();
    
    // Draw all points
    points.forEach((point) => {
        const x = toCanvasX(point.x);
        const y = toCanvasY(point.y);
        
        // Create gradient for point
        const pointGradient = ctx.createRadialGradient(x, y, 0, x, y, 8);
        pointGradient.addColorStop(0, '#4f46e5');
        pointGradient.addColorStop(0.7, '#6366f1');
        pointGradient.addColorStop(1, '#818cf8');
        
        // Draw point
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = pointGradient;
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = '#312e81';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    });
    
    // Show step-specific visualization
    if (step.title === 'Final Result' && closestPair) {
        // Highlight closest pair
        const p1 = closestPair[0];
        const p2 = closestPair[1];
        
        const x1 = toCanvasX(p1.x);
        const y1 = toCanvasY(p1.y);
        const x2 = toCanvasX(p2.x);
        const y2 = toCanvasY(p2.y);
        
        // Draw connecting line with gradient
        const lineGradient = ctx.createLinearGradient(x1, y1, x2, y2);
        lineGradient.addColorStop(0, '#ef4444');
        lineGradient.addColorStop(0.5, '#f97316');
        lineGradient.addColorStop(1, '#ef4444');
        
        ctx.strokeStyle = lineGradient;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Draw distance label
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const dist = distance(p1, p2);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        const labelText = `Distance: ${dist.toFixed(2)}`;
        ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const metrics = ctx.measureText(labelText);
        const labelWidth = metrics.width + 16;
        const labelHeight = 24;
        
        roundRect(ctx, midX - labelWidth / 2, midY - labelHeight / 2 - 20, labelWidth, labelHeight, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, midX, midY - 8);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        
        // Highlight points
        [{ x: x1, y: y1, point: p1 }, { x: x2, y: y2, point: p2 }].forEach(({ x, y, point }) => {
            // Main point
            const highlightGradient = ctx.createRadialGradient(x, y, 0, x, y, 12);
            highlightGradient.addColorStop(0, '#fef2f2');
            highlightGradient.addColorStop(0.5, '#fee2e2');
            highlightGradient.addColorStop(1, '#ef4444');
            
            ctx.beginPath();
            ctx.arc(x, y, 10, 0, 2 * Math.PI);
            ctx.fillStyle = highlightGradient;
            ctx.fill();
            
            // Border
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Point label
            ctx.fillStyle = '#1a1a1a';
            ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
            ctx.fillText(`(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`, x + 14, y - 14);
        });
    }
    
    // Draw title and step info
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Closest Pair Visualization', canvas.width / 2, 30);
    
    // Draw step information box
    if (step) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2;
        const infoX = canvas.width - 280;
        const infoY = 60;
        const infoWidth = 260;
        
        // Calculate height based on content
        let infoHeight = 50; // Base height for title
        const descLines = step.description.split('\n').length;
        infoHeight += descLines * 18; // Description lines
        if (step.code) {
            const codeLines = step.code.split('\n').length;
            infoHeight += 10 + codeLines * 16; // Code section
        }
        if (step.variables) {
            infoHeight += 30; // Variables section
        }
        infoHeight = Math.max(infoHeight, 100); // Minimum height
        
        roundRect(ctx, infoX, infoY, infoWidth, infoHeight, 12);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = '#2563eb';
        ctx.font = 'bold 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(step.title, infoX + 12, infoY + 24);
        
        ctx.fillStyle = '#4a5568';
        ctx.font = '12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const lines = step.description.split('\n');
        lines.forEach((line, i) => {
            ctx.fillText(line, infoX + 12, infoY + 44 + i * 16);
        });
        
        if (step.code) {
            ctx.fillStyle = '#1a1a1a';
            ctx.font = '11px "SF Mono", Monaco, "Cascadia Code", monospace';
            const codeLines = step.code.split('\n');
            codeLines.forEach((line, i) => {
                ctx.fillText(line, infoX + 12, infoY + 80 + i * 14);
            });
        }
    }
    
    ctx.textAlign = 'left';
}

// Legacy function for final visualization
function visualizeClosestPair(points, closestPair) {
    canvas.width = 1000;
    canvas.height = 600;
    
    // Clear canvas with gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGradient.addColorStop(0, '#fafbfc');
    bgGradient.addColorStop(1, '#f8f9fa');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Find bounds
    const xValues = points.map(p => p.x);
    const yValues = points.map(p => p.y);
    const minX = Math.min(...xValues);
    const maxX = Math.max(...xValues);
    const minY = Math.min(...yValues);
    const maxY = Math.max(...yValues);
    
    const padding = 60;
    const scaleX = (canvas.width - 2 * padding) / (maxX - minX || 1);
    const scaleY = (canvas.height - 2 * padding) / (maxY - minY || 1);
    
    // Draw modern grid with subtle lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 4]);
    for (let i = 0; i <= 10; i++) {
        const x = padding + (canvas.width - 2 * padding) * i / 10;
        const y = padding + (canvas.height - 2 * padding) * i / 10;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, canvas.height - padding);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
    }
    ctx.setLineDash([]);
    
    // Draw axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.moveTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();
    
    // Draw all points with modern styling
    points.forEach((point, index) => {
        const x = padding + (point.x - minX) * scaleX;
        const y = canvas.height - padding - (point.y - minY) * scaleY;
        
        // Create gradient for point
        const pointGradient = ctx.createRadialGradient(x, y, 0, x, y, 8);
        pointGradient.addColorStop(0, '#4f46e5');
        pointGradient.addColorStop(0.7, '#6366f1');
        pointGradient.addColorStop(1, '#818cf8');
        
        // Draw point
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = pointGradient;
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = '#312e81';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    });
    
    // Highlight closest pair with modern effects
    if (closestPair && closestPair.length === 2) {
        const p1 = closestPair[0];
        const p2 = closestPair[1];
        
        const x1 = padding + (p1.x - minX) * scaleX;
        const y1 = canvas.height - padding - (p1.y - minY) * scaleY;
        const x2 = padding + (p2.x - minX) * scaleX;
        const y2 = canvas.height - padding - (p2.y - minY) * scaleY;
        
        // Draw connecting line with gradient
        const lineGradient = ctx.createLinearGradient(x1, y1, x2, y2);
        lineGradient.addColorStop(0, '#ef4444');
        lineGradient.addColorStop(0.5, '#f97316');
        lineGradient.addColorStop(1, '#ef4444');
        
        ctx.strokeStyle = lineGradient;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Draw distance label
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const dist = distance(p1, p2);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        const labelText = `Distance: ${dist.toFixed(2)}`;
        ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const metrics = ctx.measureText(labelText);
        const labelWidth = metrics.width + 16;
        const labelHeight = 24;
        
        ctx.fillRect(midX - labelWidth / 2, midY - labelHeight / 2 - 20, labelWidth, labelHeight);
        ctx.strokeRect(midX - labelWidth / 2, midY - labelHeight / 2 - 20, labelWidth, labelHeight);
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#ef4444';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, midX, midY - 8);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        
        // Highlight points with glow effect
        [{ x: x1, y: y1, point: p1 }, { x: x2, y: y2, point: p2 }].forEach(({ x, y, point }) => {
            // Outer glow
            ctx.shadowColor = 'rgba(239, 68, 68, 0.6)';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
            ctx.fill();
            
            // Main point
            const highlightGradient = ctx.createRadialGradient(x, y, 0, x, y, 12);
            highlightGradient.addColorStop(0, '#fef2f2');
            highlightGradient.addColorStop(0.5, '#fee2e2');
            highlightGradient.addColorStop(1, '#ef4444');
            
            ctx.shadowColor = 'rgba(239, 68, 68, 0.4)';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(x, y, 10, 0, 2 * Math.PI);
            ctx.fillStyle = highlightGradient;
            ctx.fill();
            
            // Border
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Point label
            ctx.shadowColor = 'transparent';
            ctx.fillStyle = '#1a1a1a';
            ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
            ctx.fillText(`(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`, x + 14, y - 14);
        });
        
        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
    }
    
    // Draw title
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Closest Pair Visualization', canvas.width / 2, 30);
    ctx.textAlign = 'left';
}

function displayClosestPairResult(result) {
    const p1 = result.pair[0];
    const p2 = result.pair[1];
    const timings = result.timings || {};
    
    let timingHTML = '';
    if (timings.divideAndConquer !== undefined && timings.bruteForce !== undefined) {
        timingHTML = `
            <div class="result-timings" style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #e5e7eb;">
                <div class="result-label" style="margin-bottom: 15px; font-weight: bold; color: #1f2937;">Performance Timings:</div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div style="background: linear-gradient(to right, #fff7ed, #fef3c7); border: 2px solid #fb923c; border-radius: 8px; padding: 15px;">
                        <div style="font-weight: bold; color: #9a3412; margin-bottom: 8px;">Divide & Conquer</div>
                        <div style="font-size: 24px; font-weight: bold; color: #c2410c;">
                            ${timings.divideAndConquer.toFixed(5)} <span style="font-size: 14px;">ms</span>
                        </div>
                        <div style="font-size: 11px; color: #9a3412; margin-top: 3px; font-style: italic;">(Python backend, best of 5 batches)</div>
                    </div>
                    <div style="background: linear-gradient(to right, #fff7ed, #fef3c7); border: 2px solid #fb923c; border-radius: 8px; padding: 15px;">
                        <div style="font-weight: bold; color: #9a3412; margin-bottom: 8px;">Brute-force</div>
                        <div style="font-size: 24px; font-weight: bold; color: #c2410c;">
                            ${timings.bruteForce.toFixed(5)} <span style="font-size: 14px;">ms</span>
                        </div>
                        <div style="font-size: 11px; color: #9a3412; margin-top: 3px; font-style: italic;">(Python backend, best of 5 batches)</div>
                    </div>
                </div>
            </div>
        `;
    }
    
    resultContent.innerHTML = `
        <div class="result-label">Closest Pair Found:</div>
        <div class="result-value">${result.distance.toFixed(4)} units</div>
        <div class="result-details">
            <div class="result-detail-item">
                <span class="result-detail-label">Point 1:</span>
                <span class="result-detail-value">(${p1.x}, ${p1.y})</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Point 2:</span>
                <span class="result-detail-value">(${p2.x}, ${p2.y})</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Distance:</span>
                <span class="result-detail-value">√[(${p2.x}-${p1.x})² + (${p2.y}-${p1.y})²]</span>
            </div>
        </div>
        ${timingHTML}
    `;
}

// ========================================
// Recursion Tree Visualization
// ========================================

function visualizeRecursionTree() {
    if (!recursionTree) return;
    
    // Create a second canvas for recursion tree
    const treeCanvas = document.createElement('canvas');
    treeCanvas.id = 'recursion-tree-canvas';
    treeCanvas.width = 1200;
    treeCanvas.height = 700;
    
    const treeCtx = treeCanvas.getContext('2d');
    
    // Clear with gradient background
    const bgGradient = treeCtx.createLinearGradient(0, 0, treeCanvas.width, treeCanvas.height);
    bgGradient.addColorStop(0, '#fafbfc');
    bgGradient.addColorStop(1, '#f8f9fa');
    treeCtx.fillStyle = bgGradient;
    treeCtx.fillRect(0, 0, treeCanvas.width, treeCanvas.height);
    
    // Draw title with modern styling
    treeCtx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    treeCtx.fillStyle = '#1a1a1a';
    treeCtx.textAlign = 'center';
    treeCtx.fillText('Recursion Tree Visualization', treeCanvas.width / 2, 35);
    
    // Calculate tree layout
    const nodePositions = calculateTreeLayout(recursionTree, treeCanvas.width, treeCanvas.height);
    
    // Draw tree
    drawTreeRecursive(treeCtx, recursionTree, nodePositions);
    
    // Add canvas to visualization panel
    const canvasWrapper = document.getElementById('canvas-wrapper');
    // Remove existing recursion tree canvas if any
    const existingTree = document.getElementById('recursion-tree-canvas');
    if (existingTree) {
        existingTree.remove();
    }
    // Remove existing title if any
    const existingTitle = canvasWrapper.querySelector('div[data-tree-title]');
    if (existingTitle) {
        existingTitle.remove();
    }
    
    // Add title for recursion tree
    const treeTitle = document.createElement('div');
    treeTitle.setAttribute('data-tree-title', 'true');
    treeTitle.style.cssText = 'font-weight: 700; font-size: 1rem; margin-top: 1.5rem; margin-bottom: 1rem; color: #1a1a1a; text-transform: uppercase; letter-spacing: 0.05em; padding-bottom: 0.75rem; border-bottom: 2px solid #f1f5f9; width: 100%;';
    treeTitle.textContent = 'Recursion Tree';
    canvasWrapper.appendChild(treeTitle);
    canvasWrapper.appendChild(treeCanvas);
}

function calculateTreeLayout(root, width, height) {
    const positions = {};
    const nodeWidth = 120;
    const nodeHeight = 60;
    const levelHeight = 120;
    const padding = 40;
    
    function layoutNode(node, x, y, level) {
        positions[node.id] = { x, y, width: nodeWidth, height: nodeHeight };
        
        if (node.children && node.children.length > 0) {
            const childCount = node.children.length;
            const totalWidth = childCount * (nodeWidth + 20);
            const startX = x - totalWidth / 2 + nodeWidth / 2;
            
            node.children.forEach((child, index) => {
                const childX = startX + index * (nodeWidth + 20);
                const childY = y + levelHeight;
                layoutNode(child, childX, childY, level + 1);
            });
        }
    }
    
    layoutNode(root, width / 2, padding + nodeHeight, 0);
    return positions;
}

function drawTreeRecursive(ctx, node, positions) {
    const pos = positions[node.id];
    if (!pos) return;
    
    const x = pos.x;
    const y = pos.y;
    const w = pos.width;
    const h = pos.height;
    const radius = 12;
    
    // Draw connection lines first (so they appear behind nodes)
    if (node.children && node.children.length > 0) {
        node.children.forEach(child => {
            const childPos = positions[child.id];
            if (childPos) {
                // Draw curved line
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 2.5;
                
                const startY = y + h / 2;
                const endY = childPos.y - childPos.height / 2;
                const midY = (startY + endY) / 2;
                
                ctx.beginPath();
                ctx.moveTo(x, startY);
                ctx.quadraticCurveTo(x, midY, childPos.x, midY);
                ctx.lineTo(childPos.x, endY);
                ctx.stroke();
            }
        });
    }
    
    // Draw node with modern rounded rectangle
    if (node.isLeaf) {
        // Leaf node - light background with gradient
        const leafGradient = ctx.createLinearGradient(x - w/2, y - h/2, x + w/2, y + h/2);
        leafGradient.addColorStop(0, '#f1f5f9');
        leafGradient.addColorStop(1, '#e2e8f0');
        ctx.fillStyle = leafGradient;
    } else {
        // Internal node - dark with gradient
        const nodeGradient = ctx.createLinearGradient(x - w/2, y - h/2, x + w/2, y + h/2);
        nodeGradient.addColorStop(0, '#2563eb');
        nodeGradient.addColorStop(1, '#1e40af');
        ctx.fillStyle = nodeGradient;
    }
    
    // Draw rounded rectangle
    roundRect(ctx, x - w/2, y - h/2, w, h, radius);
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = node.isLeaf ? '#cbd5e1' : '#1e3a8a';
    ctx.lineWidth = 2;
    roundRect(ctx, x - w/2, y - h/2, w, h, radius);
    ctx.stroke();
    
    // Draw text
    ctx.fillStyle = node.isLeaf ? '#1a1a1a' : '#ffffff';
    ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = node.label.split('\n');
    const lineHeight = 14;
    const totalHeight = (lines.length - 1) * lineHeight;
    lines.forEach((line, i) => {
        ctx.fillText(line, x, y - totalHeight/2 + i * lineHeight);
    });
    
    // Draw children recursively
    if (node.children && node.children.length > 0) {
        node.children.forEach(child => {
            drawTreeRecursive(ctx, child, positions);
        });
    }
}

// Helper function for rounded rectangles
function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

// ========================================
// ALGORITHM 2: Integer Multiplication (D&C)
// ========================================

function runIntegerMultiplication() {
    const num1 = loadedData.num1;
    const num2 = loadedData.num2;
    
    addStep('Initialize', 'Starting Integer Multiplication using Divide & Conquer',
            `Numbers: ${num1} × ${num2}`);
    
    const result = multiplyDivideConquer(num1, num2, 0);
    
    // Visualize
    visualizeMultiplication(num1, num2, result);
    
    // Display result
    displayMultiplicationResult(num1, num2, result);
    resultPanel.style.display = 'block';
}

function multiplyDivideConquer(x, y, depth) {
    const indent = '  '.repeat(depth);
    
    // Base case
    if (x.length === 1 || y.length === 1) {
        const result = (parseInt(x) * parseInt(y)).toString();
        addStep('Base Case', 
                `${indent}Direct multiplication: ${x} × ${y} = ${result}`);
        return result;
    }
    
    // Make lengths equal
    const maxLen = Math.max(x.length, y.length);
    x = x.padStart(maxLen, '0');
    y = y.padStart(maxLen, '0');
    
    // Split in half
    const mid = Math.floor(maxLen / 2);
    const xHigh = x.substring(0, maxLen - mid);
    const xLow = x.substring(maxLen - mid);
    const yHigh = y.substring(0, maxLen - mid);
    const yLow = y.substring(maxLen - mid);
    
    addStep('Divide', 
            `${indent}Splitting numbers at position ${mid}`,
            `${x} → High: ${xHigh}, Low: ${xLow}\n${y} → High: ${yHigh}, Low: ${yLow}`);
    
    // Three recursive multiplications
    const z0 = multiplyDivideConquer(xLow, yLow, depth + 1);
    const z1 = multiplyDivideConquer(xHigh, yLow, depth + 1);
    const z2 = multiplyDivideConquer(xLow, yHigh, depth + 1);
    const z3 = multiplyDivideConquer(xHigh, yHigh, depth + 1);
    
    addStep('Combine', 
            `${indent}Combining results`,
            `z0=${z0}, z1=${z1}, z2=${z2}, z3=${z3}`);
    
    // Combine: z3 * 10^(2*mid) + (z1 + z2) * 10^mid + z0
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

function addStrings(num1, num2) {
    let result = '';
    let carry = 0;
    let i = num1.length - 1;
    let j = num2.length - 1;
    
    while (i >= 0 || j >= 0 || carry > 0) {
        const digit1 = i >= 0 ? parseInt(num1[i]) : 0;
        const digit2 = j >= 0 ? parseInt(num2[j]) : 0;
        const sum = digit1 + digit2 + carry;
        result = (sum % 10) + result;
        carry = Math.floor(sum / 10);
        i--;
        j--;
    }
    
    return result || '0';
}

function multiplyByPowerOf10(num, power) {
    return num + '0'.repeat(power);
}

// Step-by-step visualization for multiplication
function visualizeMultiplicationStep(step) {
    // For now, show the final visualization
    visualizeMultiplicationFinal();
}

function visualizeMultiplicationFinal() {
    const num1 = loadedData.num1;
    const num2 = loadedData.num2;
    const result = multiplyDivideConquer(num1, num2, 0);
    visualizeMultiplication(num1, num2, result);
}

function visualizeMultiplication(num1, num2, result) {
    canvas.width = 900;
    canvas.height = 500;
    
    // Clear with gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGradient.addColorStop(0, '#fafbfc');
    bgGradient.addColorStop(1, '#f8f9fa');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw title
    ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#1a1a1a';
    ctx.textAlign = 'center';
    ctx.fillText('Divide & Conquer Recursion Tree', canvas.width / 2, 30);
    
    const centerX = canvas.width / 2;
    const startY = 60;
    const levelHeight = 100;
    
    // Root node
    drawModernNode(centerX, startY, `${num1} × ${num2}`, true);
    
    // Level 1 - Split
    const y1 = startY + levelHeight;
    const maxLen = Math.max(num1.length, num2.length);
    const mid = Math.floor(maxLen / 2);
    
    const x1High = num1.substring(0, num1.length - mid) || '0';
    const x1Low = num1.substring(num1.length - mid);
    const y1High = num2.substring(0, num2.length - mid) || '0';
    const y1Low = num2.substring(num2.length - mid);
    
    // Draw curved lines
    drawCurvedLine(centerX, startY + 35, centerX - 180, y1 - 35);
    drawCurvedLine(centerX, startY + 35, centerX - 60, y1 - 35);
    drawCurvedLine(centerX, startY + 35, centerX + 60, y1 - 35);
    drawCurvedLine(centerX, startY + 35, centerX + 180, y1 - 35);
    
    drawModernNode(centerX - 180, y1, `${x1High}×${y1High}`, false);
    drawModernNode(centerX - 60, y1, `${x1High}×${y1Low}`, false);
    drawModernNode(centerX + 60, y1, `${x1Low}×${y1High}`, false);
    drawModernNode(centerX + 180, y1, `${x1Low}×${y1Low}`, false);
    
    // Result
    const y2 = y1 + levelHeight * 1.2;
    drawModernNode(centerX, y2, `Result: ${result}`, true);
}

function drawModernNode(x, y, text, isPrimary) {
    const radius = isPrimary ? 40 : 35;
    
    // Create gradient
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    if (isPrimary) {
        gradient.addColorStop(0, '#2563eb');
        gradient.addColorStop(1, '#1e40af');
    } else {
        gradient.addColorStop(0, '#f1f5f9');
        gradient.addColorStop(1, '#e2e8f0');
    }
    
    // Draw circle
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = isPrimary ? '#1e3a8a' : '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    // Draw text
    ctx.fillStyle = isPrimary ? '#ffffff' : '#1a1a1a';
    ctx.font = `bold ${isPrimary ? '12px' : '11px'} -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Handle long text
    if (text.length > 15) {
        const parts = text.split('×');
        if (parts.length === 2) {
            ctx.fillText(parts[0] + '×', x, y - 6);
            ctx.fillText(parts[1], x, y + 8);
        } else {
            ctx.fillText(text.substring(0, 12) + '...', x, y);
        }
    } else {
        ctx.fillText(text, x, y);
    }
    
    ctx.textAlign = 'left';
}

function drawCurvedLine(x1, y1, x2, y2) {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.stroke();
}

function displayMultiplicationResult(num1, num2, result) {
    resultContent.innerHTML = `
        <div class="result-label">Multiplication Result:</div>
        <div class="result-value">${result}</div>
        <div class="result-details">
            <div class="result-detail-item">
                <span class="result-detail-label">Number 1:</span>
                <span class="result-detail-value">${num1}</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Number 2:</span>
                <span class="result-detail-value">${num2}</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Product:</span>
                <span class="result-detail-value">${num1} × ${num2} = ${result}</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Algorithm:</span>
                <span class="result-detail-value">Divide & Conquer</span>
            </div>
        </div>
    `;
}

// ========================================
// ALGORITHM 3: Karatsuba Multiplication
// ========================================

function runKaratsubaMultiplication() {
    // Get the selected test case
    let num1, num2;
    if (loadedData.allTestCases && currentDataset.includes(':')) {
        const index = parseInt(currentDataset.split(':')[1]);
        const testCase = loadedData.allTestCases[index];
        num1 = testCase.num1;
        num2 = testCase.num2;
        addStep('Load Test Case', `Loaded test case ${index + 1}: ${num1.length} × ${num2.length} digits`);
    } else if (loadedData.num1 && loadedData.num2) {
        num1 = loadedData.num1;
        num2 = loadedData.num2;
    } else {
        showError('No test case selected. Please select a test case first.');
        return;
    }
    
    addStep('Initialize', 'Starting Karatsuba Multiplication Algorithm',
            `Number 1 (${num1.length} digits): ${num1.substring(0, Math.min(40, num1.length))}${num1.length > 40 ? '...' : ''}\nNumber 2 (${num2.length} digits): ${num2.substring(0, Math.min(40, num2.length))}${num2.length > 40 ? '...' : ''}`);
    
    const result = karatsubaMultiply(num1, num2, 0);
    
    // Visualize
    visualizeKaratsuba(num1, num2, result);
    
    // Display result
    displayKaratsubaResult(num1, num2, result);
    resultPanel.style.display = 'block';
}

function karatsubaMultiply(x, y, depth) {
    const indent = '  '.repeat(depth);
    
    // Base case
    if (x.length === 1 || y.length === 1) {
        const result = (parseInt(x) * parseInt(y)).toString();
        addStep('Base Case', 
                `${indent}Direct multiplication: ${x} × ${y} = ${result}`);
        return result;
    }
    
    // Make lengths equal and even
    const maxLen = Math.max(x.length, y.length);
    const n = maxLen % 2 === 0 ? maxLen : maxLen + 1;
    x = x.padStart(n, '0');
    y = y.padStart(n, '0');
    
    const m = Math.floor(n / 2);
    
    // Split
    const xHigh = x.substring(0, m);
    const xLow = x.substring(m);
    const yHigh = y.substring(0, m);
    const yLow = y.substring(m);
    
    addStep('Split', 
            `${indent}Splitting at position ${m}`,
            `${x} → High: ${xHigh}, Low: ${xLow}\n${y} → High: ${yHigh}, Low: ${yLow}`);
    
    // Three recursive calls (Karatsuba's optimization)
    const z0 = karatsubaMultiply(xLow, yLow, depth + 1);
    addStep('Calculate z0', 
            `${indent}z0 = low × low = ${xLow} × ${yLow} = ${z0}`);
    
    const z2 = karatsubaMultiply(xHigh, yHigh, depth + 1);
    addStep('Calculate z2', 
            `${indent}z2 = high × high = ${xHigh} × ${yHigh} = ${z2}`);
    
    const xSum = addStrings(xHigh, xLow);
    const ySum = addStrings(yHigh, yLow);
    const z1Temp = karatsubaMultiply(xSum, ySum, depth + 1);
    
    addStep('Calculate z1', 
            `${indent}z1 = (high + low) × (high + low)`,
            `(${xHigh}+${xLow}) × (${yHigh}+${yLow}) = ${xSum} × ${ySum} = ${z1Temp}`);
    
    // z1 = z1Temp - z2 - z0
    const z1 = subtractStrings(subtractStrings(z1Temp, z2), z0);
    
    addStep('Adjust z1', 
            `${indent}z1 = z1_temp - z2 - z0`,
            `${z1Temp} - ${z2} - ${z0} = ${z1}`);
    
    // Combine: z2 * 10^(2m) + z1 * 10^m + z0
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

function subtractStrings(num1, num2) {
    // Handle negative results by returning 0
    if (num1.length < num2.length || (num1.length === num2.length && num1 < num2)) {
        return '0';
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
    
    // Remove leading zeros
    result = result.replace(/^0+/, '') || '0';
    return result;
}

// Step-by-step visualization for Karatsuba
function visualizeKaratsubaStep(step) {
    // For now, show the final visualization
    visualizeKaratsubaFinal();
}

function visualizeKaratsubaFinal() {
    let num1, num2;
    if (loadedData.allTestCases && currentDataset.includes(':')) {
        const index = parseInt(currentDataset.split(':')[1]);
        const testCase = loadedData.allTestCases[index];
        num1 = testCase.num1;
        num2 = testCase.num2;
    } else if (loadedData.num1 && loadedData.num2) {
        num1 = loadedData.num1;
        num2 = loadedData.num2;
    }
    const result = karatsubaMultiply(num1, num2, 0);
    visualizeKaratsuba(num1, num2, result);
}

function visualizeKaratsuba(num1, num2, result) {
    canvas.width = 900;
    canvas.height = 600;
    
    // Clear with gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGradient.addColorStop(0, '#fafbfc');
    bgGradient.addColorStop(1, '#f8f9fa');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Title
    ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#1a1a1a';
    ctx.textAlign = 'center';
    ctx.fillText('Karatsuba Algorithm Visualization', canvas.width / 2, 35);
    
    // Draw formula breakdown
    const startY = 70;
    const lineHeight = 50;
    const centerX = canvas.width / 2;
    
    ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    
    // Original problem
    drawModernFormulaBox(centerX, startY, `${num1} × ${num2}`, true);
    
    // Split visualization
    const maxLen = Math.max(num1.length, num2.length);
    const n = maxLen % 2 === 0 ? maxLen : maxLen + 1;
    const m = Math.floor(n / 2);
    
    const x1 = num1.padStart(n, '0');
    const y1 = num2.padStart(n, '0');
    
    const xHigh = x1.substring(0, m);
    const xLow = x1.substring(m);
    const yHigh = y1.substring(0, m);
    const yLow = y1.substring(m);
    
    ctx.fillStyle = '#4a5568';
    ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('Split into:', centerX, startY + lineHeight);
    
    drawModernFormulaBox(centerX - 200, startY + lineHeight + 25, `High₁: ${xHigh}`, false);
    drawModernFormulaBox(centerX - 200, startY + lineHeight + 70, `Low₁: ${xLow}`, false);
    drawModernFormulaBox(centerX + 200, startY + lineHeight + 25, `High₂: ${yHigh}`, false);
    drawModernFormulaBox(centerX + 200, startY + lineHeight + 70, `Low₂: ${yLow}`, false);
    
    // Karatsuba steps
    const stepsY = startY + lineHeight * 3 + 30;
    
    ctx.fillStyle = '#4a5568';
    ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('Karatsuba Formula:', centerX, stepsY);
    
    drawModernFormulaBox(centerX, stepsY + 30, `z₀ = ${xLow} × ${yLow}`, false);
    drawModernFormulaBox(centerX, stepsY + 85, `z₂ = ${xHigh} × ${yHigh}`, false);
    drawModernFormulaBox(centerX, stepsY + 140, `z₁ = (${xHigh}+${xLow}) × (${yHigh}+${yLow}) - z₂ - z₀`, false);
    
    // Final formula
    ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#1a1a1a';
    ctx.fillText(`Result = z₂ × 10^${2*m} + z₁ × 10^${m} + z₀`, centerX, stepsY + 200);
    
    // Result box
    drawModernFormulaBox(centerX, stepsY + 230, `${num1} × ${num2} = ${result}`, true);
}

function drawModernFormulaBox(x, y, text, isPrimary) {
    ctx.font = isPrimary ? 'bold 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' : '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    const metrics = ctx.measureText(text);
    const width = Math.max(metrics.width + 32, 200);
    const height = 40;
    const radius = 12;
    
    // Create gradient
    const gradient = ctx.createLinearGradient(x - width/2, y, x + width/2, y);
    if (isPrimary) {
        gradient.addColorStop(0, '#2563eb');
        gradient.addColorStop(1, '#1e40af');
    } else {
        gradient.addColorStop(0, '#f1f5f9');
        gradient.addColorStop(1, '#e2e8f0');
    }
    
    // Draw rounded rectangle
    roundRect(ctx, x - width/2, y - height/2, width, height, radius);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = isPrimary ? '#1e3a8a' : '#cbd5e1';
    ctx.lineWidth = 2.5;
    roundRect(ctx, x - width/2, y - height/2, width, height, radius);
    ctx.stroke();
    
    // Draw text
    ctx.fillStyle = isPrimary ? '#ffffff' : '#1a1a1a';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
}

function displayKaratsubaResult(num1, num2, result) {
    resultContent.innerHTML = `
        <div class="result-label">Karatsuba Multiplication Result:</div>
        <div class="result-value">${result}</div>
        <div class="result-details">
            <div class="result-detail-item">
                <span class="result-detail-label">Number 1:</span>
                <span class="result-detail-value">${num1}</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Number 2:</span>
                <span class="result-detail-value">${num2}</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Product:</span>
                <span class="result-detail-value">${num1} × ${num2} = ${result}</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Algorithm:</span>
                <span class="result-detail-value">Karatsuba (Optimized D&C)</span>
            </div>
            <div class="result-detail-item">
                <span class="result-detail-label">Complexity:</span>
                <span class="result-detail-value">O(n^1.585) vs O(n²) traditional</span>
            </div>
        </div>
    `;
}

// ========================================
// Step Management
// ========================================

function addStep(title, description, code = '', variables = null, visualization = null) {
    stepsArray.push({ 
        title, 
        description, 
        code, 
        variables,
        visualization 
    });
}

function displaySteps() {
    stepsContainer.innerHTML = '';
    
    stepsArray.forEach((step, index) => {
        const stepElement = document.createElement('div');
        stepElement.className = 'step-item';
        if (index === currentStep) {
            stepElement.classList.add('active');
        }
        
        let html = `
            <div class="step-header">
                <span class="step-number">${index + 1}</span>
                <span class="step-title">${step.title}</span>
            </div>
            <div class="step-description">${step.description}</div>
        `;
        
        if (step.code) {
            html += `<div class="step-code">${step.code}</div>`;
        }
        
        if (step.variables) {
            const varsHtml = Object.entries(step.variables)
                .map(([key, value]) => `<span class="step-variable"><strong>${key}:</strong> ${value}</span>`)
                .join(' ');
            html += `<div class="step-variables">${varsHtml}</div>`;
        }
        
        stepElement.innerHTML = html;
        stepElement.addEventListener('click', () => {
            currentStep = index;
            updateVisualization();
            updateProgress();
            updateStepInfo();
            displaySteps(); // Re-render to update active state
        });
        stepsContainer.appendChild(stepElement);
    });
}

// ========================================
// Initialize on Load
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('DAA Visualizer loaded successfully!');
    
    // Check if running from file:// protocol and show warning
    if (window.location.protocol === 'file:') {
        const warningDiv = document.createElement('div');
        warningDiv.className = 'card';
        warningDiv.style.borderColor = 'var(--destructive)';
        warningDiv.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
        warningDiv.style.marginBottom = '1rem';
        warningDiv.innerHTML = `
            <div class="card-content">
                <h3 style="color: var(--destructive); margin-bottom: 0.5rem;">⚠️ Web Server Required</h3>
                <p style="color: var(--muted-foreground); margin-bottom: 1rem;">
                    You are opening this file directly (file://). This will NOT work for loading datasets.
                </p>
                <div style="background: var(--muted); padding: 1rem; border-radius: var(--radius-md); font-family: var(--font-mono); font-size: 0.875rem;">
                    <strong>To fix this, run a web server:</strong><br><br>
                    <strong>Method 1 (Python):</strong><br>
                    1. Open terminal in project folder<br>
                    2. Run: <code style="background: var(--background); padding: 2px 6px; border-radius: 4px;">python -m http.server 8000</code><br>
                    3. Open: <code style="background: var(--background); padding: 2px 6px; border-radius: 4px;">http://localhost:8000</code><br><br>
                    <strong>Method 2 (VS Code):</strong><br>
                    1. Install "Live Server" extension<br>
                    2. Right-click index.html → "Open with Live Server"
                </div>
            </div>
        `;
        
        const container = document.querySelector('.container');
        if (container) {
            container.insertBefore(warningDiv, container.firstChild);
        }
    }
});

// Event listeners are already set up correctly above


