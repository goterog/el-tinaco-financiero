import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Info } from "@phosphor-icons/react"

interface ControlSliderProps {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
  format?: (value: number) => string
  tooltip?: string
  color?: 'primary' | 'success' | 'warning' | 'destructive'
}

export function ControlSlider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  format = (v) => v.toString(),
  tooltip,
  color = 'primary'
}: ControlSliderProps) {
  const colorClasses = {
    primary: '[&_[role=slider]]:bg-primary [&_.slider-track]:bg-primary/20',
    success: '[&_[role=slider]]:bg-success [&_.slider-track]:bg-success/20',
    warning: '[&_[role=slider]]:bg-warning [&_.slider-track]:bg-warning/20',
    destructive: '[&_[role=slider]]:bg-destructive [&_.slider-track]:bg-destructive/20'
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Label className="text-sm font-medium text-foreground">{label}</Label>
          {tooltip && (
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger>
                  <Info size={16} weight="fill" className="text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-xs">{tooltip}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <span className="text-base font-medium tabular-nums text-foreground">
          {format(value)}
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={(values) => onChange(values[0])}
        min={min}
        max={max}
        step={step}
        className={colorClasses[color]}
      />
    </div>
  )
}
