export default function Footer({ currentStep, currentAlgorithm }) {
  return (
    <footer className="mt-auto w-full border-t bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 items-start md:items-center">
          {/* Left: Current Step */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Current Step:
            </span>
            <span className="text-xs sm:text-sm font-semibold text-foreground bg-background px-2 sm:px-3 py-1 rounded-md border">
              {currentStep?.title || 'Initialize'}
            </span>
          </div>

          {/* Center: Variables */}
          <div className="flex items-center gap-2 sm:gap-3 justify-start md:justify-center">
            {currentStep?.variables && Object.keys(currentStep.variables).length > 0 ? (
              <div className="flex flex-wrap gap-1 sm:gap-2 justify-start md:justify-center">
                {Object.entries(currentStep.variables).slice(0, 3).map(([key, value]) => (
                  <span 
                    key={key} 
                    className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-mono"
                  >
                    {key}: {String(value).length > 15 ? String(value).substring(0, 15) + '...' : value}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-muted-foreground">No variables</span>
            )}
          </div>

          {/* Right: Project Info */}
          <div className="text-left md:text-right">
            <p className="text-xs text-muted-foreground">
              Design and Analysis of Algorithms - Project Deliverable 2
            </p>
            <p className="text-xs font-medium text-foreground mt-1">
              Interactive Algorithm Visualization Tool
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
