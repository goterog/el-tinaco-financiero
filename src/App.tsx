import { useMemo } from "react"
import { WaterSystem } from "./components/WaterSystem"
import { ControlPanel } from "./components/ControlPanel"
import { FinancialIndicators } from "./components/FinancialIndicators"
import { useKV } from "@github/spark/hooks"
import { Drop } from "@phosphor-icons/react"
import type { ExpenseCategoryData } from "./components/ExpenseCategory"
import { Toaster } from "@/components/ui/sonner"

const DEFAULT_CATEGORIES: ExpenseCategoryData[] = [
  { id: 'cat-1', name: 'Comida', amount: 4000 },
  { id: 'cat-2', name: 'Transporte', amount: 2000 },
  { id: 'cat-3', name: 'Renta/Hipoteca', amount: 6000 }
]

function App() {
  const [activeIncomeRaw, setActiveIncomeRaw] = useKV("active-income", "15000")
  const [passiveIncomeRaw, setPassiveIncomeRaw] = useKV("passive-income", "0")
  const [expenseCategories, setExpenseCategories] = useKV<ExpenseCategoryData[]>(
    "expense-categories",
    DEFAULT_CATEGORIES
  )
  const [debtAmountRaw, setDebtAmountRaw] = useKV("debt-amount", "0")
  const [debtRateRaw, setDebtRateRaw] = useKV("debt-rate", "30")

  const activeIncome = Number(activeIncomeRaw) || 0
  const passiveIncome = Number(passiveIncomeRaw) || 0
  const debtAmount = Number(debtAmountRaw) || 0
  const debtRate = Number(debtRateRaw) || 30

  const totalExpenses = useMemo(() => {
    return (expenseCategories || []).reduce((sum, cat) => sum + cat.amount, 0)
  }, [expenseCategories])

  const financialMetrics = useMemo(() => {
    const totalIncome = activeIncome + passiveIncome
    const debtCostMonthly = (debtAmount * (debtRate / 100)) / 12
    const netFlow = totalIncome - totalExpenses - debtCostMonthly
    const isFinancialFreedom = passiveIncome >= totalExpenses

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
      tankLevel = Math.max(tankLevel, 85)
    }

    return {
      totalIncome,
      netFlow,
      debtCostMonthly,
      health,
      tankLevel,
      isFinancialFreedom
    }
  }, [activeIncome, passiveIncome, totalExpenses, debtAmount, debtRate])

  const handleCategoryUpdate = (id: string, updates: Partial<ExpenseCategoryData>) => {
    setExpenseCategories((current) =>
      (current || []).map((cat) => (cat.id === id ? { ...cat, ...updates } : cat))
    )
  }

  const handleCategoryDelete = (id: string) => {
    setExpenseCategories((current) => (current || []).filter((cat) => cat.id !== id))
  }

  const handleCategoryAdd = (category: ExpenseCategoryData) => {
    setExpenseCategories((current) => [...(current || []), category])
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 p-4 md:p-8">
        <div className="max-w-[1600px] mx-auto space-y-8">
          <header className="text-center space-y-3">
            <div className="flex items-center justify-center gap-3">
              <Drop size={42} weight="fill" className="text-primary" />
              <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
                El Tinaco Financiero
              </h1>
            </div>
            <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto">
              Visualiza tu salud financiera como agua en movimiento. Experimenta con diferentes escenarios y 
              aprende cómo fluye tu dinero.
            </p>
          </header>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            <div className="xl:col-span-7 flex flex-col items-center justify-start pt-8">
              <WaterSystem
                level={financialMetrics.tankLevel}
                health={financialMetrics.health}
                activeIncome={activeIncome}
                passiveIncome={passiveIncome}
                totalExpenses={totalExpenses}
                debtAmount={debtAmount}
                debtCostMonthly={financialMetrics.debtCostMonthly}
                isFinancialFreedom={financialMetrics.isFinancialFreedom}
              />
            </div>

            <div className="xl:col-span-5 space-y-6">
              <ControlPanel
                activeIncome={activeIncome}
                passiveIncome={passiveIncome}
                expenseCategories={expenseCategories || []}
                debtAmount={debtAmount}
                debtRate={debtRate}
                onActiveIncomeChange={(v) => setActiveIncomeRaw(String(v))}
                onPassiveIncomeChange={(v) => setPassiveIncomeRaw(String(v))}
                onExpenseCategoryUpdate={handleCategoryUpdate}
                onExpenseCategoryDelete={handleCategoryDelete}
                onExpenseCategoryAdd={handleCategoryAdd}
                onDebtAmountChange={(v) => setDebtAmountRaw(String(v))}
                onDebtRateChange={(v) => setDebtRateRaw(String(v))}
              />

              <FinancialIndicators
                netFlow={financialMetrics.netFlow}
                totalIncome={financialMetrics.totalIncome}
                expenses={totalExpenses}
                health={financialMetrics.health}
                debtCost={financialMetrics.debtCostMonthly}
                isFinancialFreedom={financialMetrics.isFinancialFreedom}
              />
            </div>
          </div>

          <footer className="text-center pt-8 border-t border-border">
            <p className="text-xs text-muted-foreground">
              💡 Tip: Aumenta tus ingresos pasivos hasta que superen tus gastos totales para alcanzar la libertad financiera
            </p>
          </footer>
        </div>
      </div>
      <Toaster />
    </>
  )
}

export default App
