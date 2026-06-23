import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { TrendUp, TrendDown, CheckCircle, WarningCircle } from "@phosphor-icons/react"

interface FinancialIndicatorsProps {
  netFlow: number
  totalIncome: number
  expenses: number
  health: 'healthy' | 'caution' | 'danger'
  debtCost: number
  isFinancialFreedom: boolean
}

export function FinancialIndicators({
  netFlow,
  totalIncome,
  expenses,
  health,
  debtCost,
  isFinancialFreedom
}: FinancialIndicatorsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(Math.abs(value))
  }

  const healthConfig = {
    healthy: {
      label: 'Saludable',
      color: 'bg-success text-success-foreground',
      icon: CheckCircle,
      description: 'Tu situación financiera es sólida'
    },
    caution: {
      label: 'Precaución',
      color: 'bg-warning text-warning-foreground',
      icon: WarningCircle,
      description: 'Mantén un ojo en tus finanzas'
    },
    danger: {
      label: 'Peligro',
      color: 'bg-destructive text-destructive-foreground',
      icon: WarningCircle,
      description: 'Necesitas hacer ajustes urgentes'
    }
  }

  const config = healthConfig[health]
  const Icon = config.icon

  return (
    <div className="space-y-4">
      <Card className="p-5 border-2">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base font-semibold">Estado Financiero</h3>
          <Badge className={config.color}>
            <Icon size={16} weight="fill" className="mr-1" />
            {config.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{config.description}</p>
      </Card>

      <Card className="p-5 border-2">
        <h3 className="font-display text-base font-semibold mb-4">Resumen Mensual</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Ingresos Totales</span>
            <span className="font-medium text-success tabular-nums">
              {formatCurrency(totalIncome)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Gastos</span>
            <span className="font-medium text-warning tabular-nums">
              {formatCurrency(expenses)}
            </span>
          </div>
          {debtCost > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Costo de Deuda/Mes</span>
              <span className="font-medium text-destructive tabular-nums">
                {formatCurrency(debtCost)}
              </span>
            </div>
          )}
          <div className="pt-3 border-t-2 border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Flujo Neto</span>
              {netFlow > 0 ? (
                <TrendUp size={18} weight="bold" className="text-success" />
              ) : netFlow < 0 ? (
                <TrendDown size={18} weight="bold" className="text-destructive" />
              ) : null}
            </div>
            <span
              className={`font-bold text-lg tabular-nums ${
                netFlow > 0 ? 'text-success' : netFlow < 0 ? 'text-destructive' : 'text-foreground'
              }`}
            >
              {netFlow >= 0 ? '+' : '-'}{formatCurrency(netFlow)}
            </span>
          </div>
        </div>
      </Card>

      {isFinancialFreedom && (
        <Card className="p-5 border-2 border-success bg-success/5">
          <h3 className="font-display text-base font-semibold text-success mb-2">
            🌟 Modo Libertad Financiera
          </h3>
          <p className="text-sm text-muted-foreground">
            Tus ingresos pasivos cubren completamente tus gastos. ¡Podrías dejar de trabajar y seguir viviendo!
          </p>
        </Card>
      )}
    </div>
  )
}
