import { Card } from "@/components/ui/card"
import { ControlSlider } from "./ControlSlider"

interface ControlPanelProps {
  activeIncome: number
  passiveIncome: number
  expenses: number
  debtAmount: number
  debtRate: number
  onActiveIncomeChange: (value: number) => void
  onPassiveIncomeChange: (value: number) => void
  onExpensesChange: (value: number) => void
  onDebtAmountChange: (value: number) => void
  onDebtRateChange: (value: number) => void
}

export function ControlPanel({
  activeIncome,
  passiveIncome,
  expenses,
  debtAmount,
  debtRate,
  onActiveIncomeChange,
  onPassiveIncomeChange,
  onExpensesChange,
  onDebtAmountChange,
  onDebtRateChange
}: ControlPanelProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatPercent = (value: number) => `${value}%`

  return (
    <Card className="p-6 space-y-6 backdrop-blur-sm bg-card/80 border-2">
      <div>
        <h2 className="font-display text-xl font-semibold mb-1">Controles Financieros</h2>
        <p className="text-sm text-muted-foreground">
          Ajusta los valores para ver el impacto en tu tinaco
        </p>
      </div>

      <div className="space-y-6">
        <ControlSlider
          label="Ingreso Activo (Salario)"
          value={activeIncome}
          onChange={onActiveIncomeChange}
          min={0}
          max={50000}
          step={1000}
          format={formatCurrency}
          tooltip="Dinero que ganas trabajando activamente cada mes (salario, freelance, etc.)"
          color="primary"
        />

        <ControlSlider
          label="Ingreso Pasivo"
          value={passiveIncome}
          onChange={onPassiveIncomeChange}
          min={0}
          max={30000}
          step={500}
          format={formatCurrency}
          tooltip="Dinero que recibes sin trabajar activamente (inversiones, rentas, dividendos, etc.)"
          color="success"
        />

        <ControlSlider
          label="Gastos Mensuales"
          value={expenses}
          onChange={onExpensesChange}
          min={0}
          max={40000}
          step={1000}
          format={formatCurrency}
          tooltip="Total de dinero que gastas cada mes (necesidades + gustos)"
          color="warning"
        />

        <div className="pt-4 border-t-2 border-border space-y-6">
          <div>
            <h3 className="font-display text-base font-semibold mb-2 text-destructive">
              Sistema de Deuda
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              La deuda te da liquidez ahora, pero te cuesta más después
            </p>
          </div>

          <ControlSlider
            label="Monto de Deuda"
            value={debtAmount}
            onChange={onDebtAmountChange}
            min={0}
            max={100000}
            step={5000}
            format={formatCurrency}
            tooltip="Cantidad total que debes actualmente"
            color="destructive"
          />

          <ControlSlider
            label="Tasa de Interés Anual"
            value={debtRate}
            onChange={onDebtRateChange}
            min={0}
            max={100}
            step={5}
            format={formatPercent}
            tooltip="Porcentaje anual que pagas por la deuda (tarjetas de crédito suelen ser 30-50%)"
            color="destructive"
          />
        </div>
      </div>
    </Card>
  )
}
