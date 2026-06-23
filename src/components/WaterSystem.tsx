import { motion } from "framer-motion"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { AnimatedPipe } from "./AnimatedPipe"

interface WaterSystemProps {
  level: number
  health: 'healthy' | 'caution' | 'danger'
  activeIncome: number
  passiveIncome: number
  totalExpenses: number
  debtAmount: number
  debtCostMonthly: number
  isFinancialFreedom: boolean
}

export function WaterSystem({
  level,
  health,
  activeIncome,
  passiveIncome,
  totalExpenses,
  debtAmount,
  debtCostMonthly,
  isFinancialFreedom
}: WaterSystemProps) {
  const mainTankWidth = 180
  const mainTankHeight = 280
  const smallTankWidth = 120
  const smallTankHeight = 140

  const waterHeight = (level / 100) * mainTankHeight

  const healthColors = {
    healthy: 'oklch(0.65 0.15 155)',
    caution: 'oklch(0.7 0.15 45)',
    danger: 'oklch(0.6 0.22 25)'
  }

  const waterColor = healthColors[health]

  const activeIncomeColor = 'oklch(0.7 0.12 195)'
  const passiveIncomeColor = 'oklch(0.65 0.15 155)'
  const expenseColor = 'oklch(0.7 0.15 45)'
  const debtColor = 'oklch(0.6 0.22 25)'

  return (
    <div className="flex flex-col items-center justify-center">
      <TooltipProvider delayDuration={300}>
        <svg
          width={700}
          height={520}
          className="overflow-visible"
          viewBox="0 0 700 520"
        >
          <defs>
            <linearGradient id="mainWaterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: waterColor, stopOpacity: 0.75 }} />
              <stop offset="100%" style={{ stopColor: waterColor, stopOpacity: 0.95 }} />
            </linearGradient>

            <linearGradient id="passiveWaterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: passiveIncomeColor, stopOpacity: 0.75 }} />
              <stop offset="100%" style={{ stopColor: passiveIncomeColor, stopOpacity: 0.95 }} />
            </linearGradient>

            <linearGradient id="debtWaterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: debtColor, stopOpacity: 0.75 }} />
              <stop offset="100%" style={{ stopColor: debtColor, stopOpacity: 0.95 }} />
            </linearGradient>

            {isFinancialFreedom && (
              <filter id="freedomGlow">
                <feGaussianBlur stdDeviation="5" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            )}

            <pattern id="waterRipple" x="0" y="0" width="100" height="20" patternUnits="userSpaceOnUse">
              <motion.path
                d="M0 10 Q25 5 50 10 T100 10"
                fill="none"
                stroke={waterColor}
                strokeWidth="1"
                opacity="0.3"
                animate={{
                  x: [0, 100]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </pattern>
          </defs>

          <Tooltip>
            <TooltipTrigger asChild>
              <g transform="translate(130, 50)">
                <rect
                  x={0}
                  y={0}
                  width={mainTankWidth}
                  height={mainTankHeight}
                  fill="none"
                  stroke="oklch(0.45 0.13 240)"
                  strokeWidth={4}
                  rx={12}
                  filter={isFinancialFreedom ? "url(#freedomGlow)" : undefined}
                />

                {waterHeight > 0 && (
                  <>
                    <motion.rect
                      x={0}
                      y={mainTankHeight - waterHeight}
                      width={mainTankWidth}
                      height={waterHeight}
                      fill="url(#mainWaterGradient)"
                      rx={12}
                      initial={false}
                      animate={{
                        y: mainTankHeight - waterHeight,
                        height: waterHeight
                      }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                    />

                    <motion.line
                      x1={0}
                      y1={mainTankHeight - waterHeight}
                      x2={mainTankWidth}
                      y2={mainTankHeight - waterHeight}
                      stroke={waterColor}
                      strokeWidth={2}
                      opacity={0.5}
                      animate={{
                        y1: [
                          mainTankHeight - waterHeight - 2,
                          mainTankHeight - waterHeight + 2,
                          mainTankHeight - waterHeight - 2
                        ],
                        y2: [
                          mainTankHeight - waterHeight - 2,
                          mainTankHeight - waterHeight + 2,
                          mainTankHeight - waterHeight - 2
                        ]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                  </>
                )}

                {isFinancialFreedom && (
                  <motion.rect
                    x={-3}
                    y={-3}
                    width={mainTankWidth + 6}
                    height={mainTankHeight + 6}
                    fill="none"
                    stroke="oklch(0.65 0.15 155)"
                    strokeWidth={2}
                    rx={14}
                    opacity={0.6}
                    animate={{
                      opacity: [0.3, 0.8, 0.3]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                )}

                <text
                  x={mainTankWidth / 2}
                  y={-15}
                  textAnchor="middle"
                  className="fill-foreground font-display font-bold text-sm"
                >
                  Liquidez
                </text>

                <text
                  x={mainTankWidth / 2}
                  y={mainTankHeight / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-foreground font-display font-bold text-4xl"
                  style={{ pointerEvents: 'none' }}
                >
                  {level.toFixed(0)}%
                </text>
              </g>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs font-semibold">Tinaco de Liquidez</p>
              <p className="text-xs text-muted-foreground">Tu dinero disponible mes a mes</p>
            </TooltipContent>
          </Tooltip>

          {passiveIncome > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <g transform="translate(500, 120)">
                  <rect
                    x={0}
                    y={0}
                    width={smallTankWidth}
                    height={smallTankHeight}
                    fill="none"
                    stroke={passiveIncomeColor}
                    strokeWidth={3}
                    rx={8}
                  />

                  <motion.rect
                    x={0}
                    y={smallTankHeight * 0.3}
                    width={smallTankWidth}
                    height={smallTankHeight * 0.7}
                    fill="url(#passiveWaterGradient)"
                    rx={8}
                    animate={{
                      y: [smallTankHeight * 0.3, smallTankHeight * 0.25, smallTankHeight * 0.3]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />

                  <text
                    x={smallTankWidth / 2}
                    y={-15}
                    textAnchor="middle"
                    className="fill-foreground font-display font-semibold text-xs"
                  >
                    Activos
                  </text>

                  <text
                    x={smallTankWidth / 2}
                    y={smallTankHeight / 2 + 10}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-foreground font-display font-bold text-lg"
                    style={{ pointerEvents: 'none' }}
                  >
                    💰
                  </text>
                </g>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs font-semibold">Tanque de Activos</p>
                <p className="text-xs text-muted-foreground">Generan ingresos pasivos</p>
              </TooltipContent>
            </Tooltip>
          )}

          {debtAmount > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <g transform="translate(20, 350)">
                  <rect
                    x={0}
                    y={0}
                    width={smallTankWidth - 20}
                    height={smallTankHeight - 40}
                    fill="none"
                    stroke={debtColor}
                    strokeWidth={3}
                    rx={8}
                    strokeDasharray="8,4"
                  />

                  <motion.rect
                    x={0}
                    y={20}
                    width={smallTankWidth - 20}
                    height={smallTankHeight - 60}
                    fill="url(#debtWaterGradient)"
                    rx={8}
                    animate={{
                      opacity: [0.7, 0.9, 0.7]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />

                  <text
                    x={(smallTankWidth - 20) / 2}
                    y={-12}
                    textAnchor="middle"
                    className="fill-destructive font-display font-bold text-xs"
                  >
                    Deuda
                  </text>

                  <text
                    x={(smallTankWidth - 20) / 2}
                    y={(smallTankHeight - 40) / 2 + 10}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-foreground font-display font-bold text-lg"
                    style={{ pointerEvents: 'none' }}
                  >
                    ⚠️
                  </text>
                </g>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs font-semibold">Sistema de Deuda</p>
                <p className="text-xs text-muted-foreground">Cuesta más de lo que recibes</p>
              </TooltipContent>
            </Tooltip>
          )}

          <AnimatedPipe
            x1={50}
            y1={60}
            x2={135}
            y2={60}
            amount={activeIncome}
            color={activeIncomeColor}
            gradientId="activeIncomePipe"
            direction="horizontal"
            isActive={activeIncome > 0}
          />

          {activeIncome > 0 && (
            <g>
              <AnimatedPipe
                x1={135}
                y1={60}
                x2={135}
                y2={85}
                amount={activeIncome}
                color={activeIncomeColor}
                gradientId="activeIncomeDown"
                direction="vertical"
                isActive={true}
              />
              <text
                x={30}
                y={55}
                className="fill-accent font-display font-semibold text-xs"
              >
                Salario
              </text>
            </g>
          )}

          {passiveIncome > 0 && (
            <>
              <AnimatedPipe
                x1={500}
                y1={190}
                x2={320}
                y2={190}
                amount={passiveIncome}
                color={passiveIncomeColor}
                gradientId="passiveIncomePipe"
                direction="horizontal"
                isActive={true}
              />
              <AnimatedPipe
                x1={320}
                y1={190}
                x2={320}
                y2={140}
                amount={passiveIncome}
                color={passiveIncomeColor}
                gradientId="passiveIncomeDown"
                direction="vertical"
                isActive={true}
              />
              <text
                x={380}
                y={185}
                className="fill-success font-display font-semibold text-xs"
              >
                Pasivo
              </text>
            </>
          )}

          {totalExpenses > 0 && (
            <>
              <AnimatedPipe
                x1={220}
                y1={330}
                x2={220}
                y2={400}
                amount={totalExpenses}
                color={expenseColor}
                gradientId="expensePipe"
                direction="vertical"
                isActive={true}
              />
              <AnimatedPipe
                x1={220}
                y1={400}
                x2={220}
                y2={450}
                amount={totalExpenses}
                color={expenseColor}
                gradientId="expenseDown"
                direction="vertical"
                isActive={true}
              />

              {Array.from({ length: Math.min(Math.ceil(totalExpenses / 2500), 6) }).map((_, i) => (
                <motion.circle
                  key={`expense-drop-${i}`}
                  r={4}
                  fill={expenseColor}
                  opacity={0.8}
                  animate={{
                    cx: 220,
                    cy: [450, 480],
                    opacity: [0.8, 0]
                  }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    ease: "easeIn",
                    delay: i * 0.2
                  }}
                />
              ))}

              <text
                x={235}
                y={370}
                className="fill-warning font-display font-semibold text-xs"
              >
                Gastos
              </text>
            </>
          )}

          {debtAmount > 0 && debtCostMonthly > 0 && (
            <>
              <AnimatedPipe
                x1={110}
                y1={370}
                x2={140}
                y2={300}
                amount={debtCostMonthly * 2}
                color={debtColor}
                gradientId="debtOutPipe"
                direction="diagonal"
                isActive={true}
              />

              <text
                x={90}
                y={335}
                className="fill-destructive font-display font-bold text-xs"
              >
                -${debtCostMonthly.toFixed(0)}/mes
              </text>
            </>
          )}
        </svg>
      </TooltipProvider>

      {isFinancialFreedom && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 px-6 py-3 bg-success/10 border-2 border-success rounded-xl"
        >
          <p className="text-base font-bold text-success text-center">
            🎉 ¡Libertad Financiera Alcanzada!
          </p>
          <p className="text-sm text-muted-foreground text-center mt-1">
            Tus ingresos pasivos cubren todos tus gastos
          </p>
        </motion.div>
      )}
    </div>
  )
}
