import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "@phosphor-icons/react"
import { ControlSlider } from "./ControlSlider"
import { ExpenseCategory, type ExpenseCategoryData } from "./ExpenseCategory"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { toast } from "sonner"

interface ControlPanelProps {
  activeIncome: number
  passiveIncome: number
  expenseCategories: ExpenseCategoryData[]
  debtAmount: number
  debtRate: number
  onActiveIncomeChange: (value: number) => void
  onPassiveIncomeChange: (value: number) => void
  onExpenseCategoryUpdate: (id: string, updates: Partial<ExpenseCategoryData>) => void
  onExpenseCategoryDelete: (id: string) => void
  onExpenseCategoryAdd: (category: ExpenseCategoryData) => void
  onDebtAmountChange: (value: number) => void
  onDebtRateChange: (value: number) => void
}

export function ControlPanel({
  activeIncome,
  passiveIncome,
  expenseCategories,
  debtAmount,
  debtRate,
  onActiveIncomeChange,
  onPassiveIncomeChange,
  onExpenseCategoryUpdate,
  onExpenseCategoryDelete,
  onExpenseCategoryAdd,
  onDebtAmountChange,
  onDebtRateChange
}: ControlPanelProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState("")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatPercent = (value: number) => `${value}%`

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) {
      toast.error("Por favor ingresa un nombre para la categoría")
      return
    }

    if (expenseCategories.length >= 15) {
      toast.error("Has alcanzado el límite de 15 categorías")
      return
    }

    const newCategory: ExpenseCategoryData = {
      id: `category-${Date.now()}`,
      name: newCategoryName.trim(),
      amount: 0
    }

    onExpenseCategoryAdd(newCategory)
    setNewCategoryName("")
    setIsAddDialogOpen(false)
    toast.success(`Categoría "${newCategory.name}" agregada`)
  }

  const totalExpenses = expenseCategories.reduce((sum, cat) => sum + cat.amount, 0)

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-6 backdrop-blur-sm bg-card/80 border-2">
        <div>
          <h2 className="font-display text-xl font-semibold mb-1">Ingresos</h2>
          <p className="text-sm text-muted-foreground">
            Fuentes de dinero que entran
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
        </div>
      </Card>

      <Card className="p-6 space-y-6 backdrop-blur-sm bg-card/80 border-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold mb-1">
              Gastos por Categoría
            </h2>
            <p className="text-sm text-muted-foreground">
              Total: {formatCurrency(totalExpenses)}
            </p>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus size={18} weight="bold" />
                Agregar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nueva Categoría de Gasto</DialogTitle>
                <DialogDescription>
                  Agrega una nueva categoría para organizar mejor tus gastos
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="category-name">Nombre de la categoría</Label>
                  <Input
                    id="category-name"
                    placeholder="Ej: Comida, Transporte, Renta..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCategory()
                    }}
                    maxLength={30}
                    autoFocus
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAddDialogOpen(false)
                    setNewCategoryName("")
                  }}
                >
                  Cancelar
                </Button>
                <Button onClick={handleAddCategory}>Crear Categoría</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {expenseCategories.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm mb-3">No tienes categorías de gastos</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsAddDialogOpen(true)}
                className="gap-2"
              >
                <Plus size={16} weight="bold" />
                Agregar primera categoría
              </Button>
            </div>
          ) : (
            expenseCategories.map((category) => (
              <ExpenseCategory
                key={category.id}
                category={category}
                onUpdate={onExpenseCategoryUpdate}
                onDelete={(id) => {
                  onExpenseCategoryDelete(id)
                  toast.success("Categoría eliminada")
                }}
              />
            ))
          )}
        </div>
      </Card>

      <Card className="p-6 space-y-6 backdrop-blur-sm bg-card/80 border-2 border-destructive/20">
        <div>
          <h2 className="font-display text-xl font-semibold mb-1 text-destructive">
            Sistema de Deuda
          </h2>
          <p className="text-sm text-muted-foreground">
            La deuda te da liquidez ahora, pero te cuesta más después
          </p>
        </div>

        <div className="space-y-6">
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

          {debtAmount > 0 && debtRate > 0 && (
            <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-lg space-y-2">
              <p className="text-xs font-semibold text-destructive">
                💡 Costo Real de tu Deuda
              </p>
              <p className="text-xs text-muted-foreground">
                Debes ${formatCurrency(debtAmount)} pero con {debtRate}% de interés anual, 
                estás pagando <span className="font-bold text-destructive">
                  {formatCurrency((debtAmount * (debtRate / 100)) / 12)}/mes
                </span> solo en intereses.
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
