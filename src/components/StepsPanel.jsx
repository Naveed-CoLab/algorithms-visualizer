import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export default function StepsPanel({ steps, currentStep, onStepClick }) {
  return (
    <Card>
      <CardHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4">
        <CardTitle className="text-xs sm:text-sm uppercase tracking-wider">Step-by-Step Execution</CardTitle>
      </CardHeader>
      <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
        <div className="space-y-2 sm:space-y-3 max-h-[400px] sm:max-h-[500px] overflow-y-auto">
          {steps.map((step, index) => (
            <div
              key={index}
              onClick={() => onStepClick(index)}
              className={cn(
                "p-3 sm:p-4 rounded-md border-l-4 cursor-pointer transition-all",
                index === currentStep
                  ? "bg-primary/10 border-primary border-l-4"
                  : "bg-muted/50 border-l-4 border-transparent hover:bg-muted"
              )}
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2">
                <div className={cn(
                  "flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full text-xs font-bold flex-shrink-0",
                  index === currentStep
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}>
                  {index + 1}
                </div>
                <h4 className="font-semibold text-xs sm:text-sm">{step.title}</h4>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground ml-8 sm:ml-10 mb-2">{step.description}</p>
              {step.code && (
                <div className="ml-8 sm:ml-10 mt-2 p-2 bg-background border rounded text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                  {step.code}
                </div>
              )}
              {step.variables && (
                <div className="ml-8 sm:ml-10 mt-2 flex flex-wrap gap-2">
                  {Object.entries(step.variables).map(([key, value]) => (
                    <span
                      key={key}
                      className="px-2 py-1 bg-background border rounded text-xs font-mono"
                    >
                      <strong className="text-primary">{key}:</strong> {String(value).length > 15 ? String(value).substring(0, 15) + '...' : value}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

