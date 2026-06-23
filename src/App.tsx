import { useMemo } from "react"
import { WaterTank } from "./components/WaterTank"
import { ControlPanel } from "./components/ControlPanel"
import { FinancialIndicators } from "./components/FinancialIndicators"
import { useKV } from "@github/spark/hooks"
import { Drop } from "@phosphor-icons/react"

function App() {
  const [activeIncomeRaw, setActiveIncomeRaw] = useKV("active-income", "15000")
  const [passiveIncomeRaw, setPassiveIncomeRaw] = useKV("passive-income", "0")
  const [expensesRaw, setExpensesRaw] = useKV("expenses", "12000")
  const [debtAmountRaw, setDebtAmountRaw] = useKV("debt-amount", "0")
  const [debtRateRaw, setDebtRateRaw] = useKV("debt-rate", "30")

  const activeIncome = Number(activeIncomeRaw) || 15000
  const passiveIncome = Number(passiveIncomeRaw) || 0
  const expenses = Number(expensesRaw) || 12000
  const debtAmount = Number(debtAmountRaw) || 0
  const debtRate = Number(debtRateRaw) || 30

  const financialMetrics = useMemo(() => {
    const totalIncome = activeIncome + passiveIncome
    const debtCostMonthly = (debtAmount * (debtRate / 100)) / 12
    const netFlow = totalIncome - expenses - debtCostMonthly
    const isFinancialFreedom = passiveIncome >= expenses

    let health: 'healthy' | 'caution' | 'danger' = 'healthy'
    if (netFlow < 0) {
      health = 'danger'
    } else if (netFlow < totalIncome * 0.2) {
      health = 'caution'
    }

    const maxCapacity = Math.max(totalIncome * 3, 50000)
    let tankLevel = 50

    if (netFlow > 0) {
      tankLevel = Math.min(95, 50 + (netFlow / maxCapacity) * 100)
    } else if (netFlow < 0) {
      tankLevel = Math.max(5, 50 - (Math.abs(netFlow) / maxCapacity) * 100)
    }

    if (isFinancialFreedom) {
      tankLevel = 90
    }

    return {
      totalIncome,
      netFlow,
      debtCostMonthly,
      health,
      tankLevel,
      isFinancialFreedom
    }
  }, [activeIncome, passiveIncome, expenses, debtAmount, debtRate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <Drop size={40} weight="fill" className="text-primary" />
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
              El Tinaco Financiero
            </h1>
          </div>
          <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto">
            Visualiza tu salud financiera de forma simple: el agua representa tu dinero. 
            Experimenta con diferentes escenarios y aprende sobre finanzas personales.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            <WaterTank
              level={financialMetrics.tankLevel}
              health={financialMetrics.health}
              activeIncome={activeIncome}
              passiveIncome={passiveIncome}
              expenses={expenses}
              isFinancialFreedom={financialMetrics.isFinancialFreedom}
            />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <ControlPanel
              activeIncome={activeIncome}
              passiveIncome={passiveIncome}
              expenses={expenses}
              debtAmount={debtAmount}
              debtRate={debtRate}
              onActiveIncomeChange={(v) => setActiveIncomeRaw(String(v))}
              onPassiveIncomeChange={(v) => setPassiveIncomeRaw(String(v))}
              onExpensesChange={(v) => setExpensesRaw(String(v))}
              onDebtAmountChange={(v) => setDebtAmountRaw(String(v))}
              onDebtRateChange={(v) => setDebtRateRaw(String(v))}
            />

            <FinancialIndicators
              netFlow={financialMetrics.netFlow}
              totalIncome={financialMetrics.totalIncome}
              expenses={expenses}
              health={financialMetrics.health}
              debtCost={financialMetrics.debtCostMonthly}
              isFinancialFreedom={financialMetrics.isFinancialFreedom}
            />
          </div>
        </div>

        <footer className="text-center pt-8 border-t border-border">
          <p className="text-xs text-muted-foreground">
            💡 Tip: Aumenta tus ingresos pasivos hasta que superen tus gastos para alcanzar la libertad financiera
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App