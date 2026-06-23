import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Trash, PencilSimple, Check, X } from "@phosphor-icons/react"
import { ControlSlider } from "./ControlSlider"
import { motion } from "framer-motion"

export interface ExpenseCategoryData {
  id: string
  name: string
  amount: number
}

interface ExpenseCategoryProps {
  category: ExpenseCategoryData
  onUpdate: (id: string, updates: Partial<ExpenseCategoryData>) => void
  onDelete: (id: string) => void
}

export function ExpenseCategory({ category, onUpdate, onDelete }: ExpenseCategoryProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(category.name)

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const handleSaveName = () => {
    if (editName.trim()) {
      onUpdate(category.id, { name: editName.trim() })
      setIsEditing(false)
    }
  }

  const handleCancelEdit = () => {
    setEditName(category.name)
    setIsEditing(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`p-4 space-y-3 border-2 transition-colors ${
        isEditing ? 'border-accent' : 'border-border'
      }`}>
        <div className="flex items-center justify-between gap-2">
          {isEditing ? (
            <div className="flex items-center gap-2 flex-1">
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName()
                  if (e.key === 'Escape') handleCancelEdit()
                }}
                className="h-8 text-sm"
                autoFocus
                maxLength={30}
              />
              <Button
                size="sm"
                variant="ghost"
                onClick={handleSaveName}
                className="h-8 w-8 p-0 text-success hover:text-success"
              >
                <Check size={18} weight="bold" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCancelEdit}
                className="h-8 w-8 p-0 text-muted-foreground"
              >
                <X size={18} weight="bold" />
              </Button>
            </div>
          ) : (
            <>
              <h4 className="text-sm font-semibold text-foreground flex-1">
                {category.name}
              </h4>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditing(true)}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-accent"
                >
                  <PencilSimple size={16} weight="bold" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(category.id)}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash size={16} weight="bold" />
                </Button>
              </div>
            </>
          )}
        </div>

        <ControlSlider
          label=""
          value={category.amount}
          onChange={(value) => onUpdate(category.id, { amount: value })}
          min={0}
          max={20000}
          step={100}
          format={formatCurrency}
          color="warning"
        />
      </Card>
    </motion.div>
  )
}
