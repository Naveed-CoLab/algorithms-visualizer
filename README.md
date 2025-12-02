# DAA Algorithm Visualizer

Interactive visualization tool for Divide & Conquer algorithms.

## Features

- **Closest Pair of Points**: Visualize the divide and conquer approach for finding the closest pair of points in 2D space
- **Karatsuba Multiplication**: See how large integer multiplication is optimized using the Karatsuba algorithm
- **Step-by-Step Execution**: Follow along with detailed explanations at each step
- **Interactive Controls**: Play, pause, and navigate through algorithm execution
- **Modern UI**: Built with React, Tailwind CSS, and Shadcn UI components

## Algorithms

### 1. Closest Pair of Points
- **Time Complexity**: O(n log n)
- **Space Complexity**: O(n)
- Visualizes point scatter plot and recursive divide & conquer process

### 2. Karatsuba Multiplication
- **Time Complexity**: O(n^log₂3) ≈ O(n^1.585)
- **Space Complexity**: O(n)
- Shows the three recursive multiplications (z0, z1, z2) and combination steps

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

### Deploy to Netlify

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Connect to Netlify**:
   - Go to [Netlify](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub repository
   - Netlify will auto-detect the configuration from `netlify.toml`

3. **Manual Deployment** (Alternative):
   ```bash
   npm run build
   # Upload the 'dist' folder to Netlify
   ```

The project includes:
- `netlify.toml` - Netlify configuration
- `_redirects` - SPA routing configuration
- Automatic build and deploy settings

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS
- **Shadcn UI** - Component library
- **Radix UI** - Accessible components
- **Lucide React** - Icon library

## Project Structure

```
src/
├── components/         # React components
│   ├── ui/            # Shadcn UI components
│   ├── Header.jsx     # App header
│   ├── StepsPanel.jsx # Step-by-step display
│   └── ...
├── hooks/             # Custom React hooks
├── utils/             # Algorithm implementations and visualizations
├── App.jsx            # Main application
└── main.jsx           # Entry point

public/
└── datasets/          # Algorithm test datasets
```

## License

ISC

## Authors

DAA Project - Deliverable 5
