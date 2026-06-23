import { motion } from "framer-motion"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface WaterTankProps {
  level: number
  health: 'healthy' | 'caution' | 'danger'
  activeIncome: number
  passiveIncome: number
  expenses: number
  isFinancialFreedom: boolean
}

export function WaterTank({
  level,
  health,
  activeIncome,
  passiveIncome,
  expenses,
  isFinancialFreedom
}: WaterTankProps) {
  const tankHeight = 300
  const tankWidth = 200
  const waterHeight = (level / 100) * tankHeight

  const healthColors = {
    healthy: 'oklch(0.65 0.15 155)',
    caution: 'oklch(0.7 0.15 45)',
    danger: 'oklch(0.6 0.22 25)'
  }

  const waterColor = healthColors[health]

  return (
    <div className="flex flex-col items-center justify-center gap-8">
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <svg
              width={tankWidth + 100}
              height={tankHeight + 150}
              className="overflow-visible"
            >
              <defs>
                <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: waterColor, stopOpacity: 0.8 }} />
                  <stop offset="100%" style={{ stopColor: waterColor, stopOpacity: 0.95 }} />
                </linearGradient>

                <linearGradient id="activeIncomeFlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: 'oklch(0.7 0.12 195)', stopOpacity: 0 }} />
                  <stop offset="50%" style={{ stopColor: 'oklch(0.7 0.12 195)', stopOpacity: 0.8 }} />
                  <stop offset="100%" style={{ stopColor: 'oklch(0.7 0.12 195)', stopOpacity: 0 }} />
                  <animate
                    attributeName="x1"
                    from="-100%"
                    to="100%"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="x2"
                    from="0%"
                    to="200%"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </linearGradient>

                <linearGradient id="passiveIncomeFlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: 'oklch(0.65 0.15 155)', stopOpacity: 0 }} />
                  <stop offset="50%" style={{ stopColor: 'oklch(0.65 0.15 155)', stopOpacity: 0.8 }} />
                  <stop offset="100%" style={{ stopColor: 'oklch(0.65 0.15 155)', stopOpacity: 0 }} />
                  <animate
                    attributeName="x1"
                    from="-100%"
                    to="100%"
                    dur="2.5s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="x2"
                    from="0%"
                    to="200%"
                    dur="2.5s"
                    repeatCount="indefinite"
                  />
                </linearGradient>

                {isFinancialFreedom && (
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                )}
              </defs>

              {activeIncome > 0 && (
                <g>
                  <TooltipProvider delayDuration={300}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <g>
                          <line
                            x1={20}
                            y1={50}
                            x2={tankWidth / 2 + 30}
                            y2={50}
                            stroke="url(#activeIncomeFlow)"
                            strokeWidth={Math.max(4, Math.min(activeIncome / 2000, 12))}
                            strokeLinecap="round"
                          />
                          <line
                            x1={tankWidth / 2 + 30}
                            y1={50}
                            x2={tankWidth / 2 + 30}
                            y2={80}
                            stroke="url(#activeIncomeFlow)"
                            strokeWidth={Math.max(4, Math.min(activeIncome / 2000, 12))}
                            strokeLinecap="round"
                          />
                        </g>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">Ingreso Activo (Salario)</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </g>
              )}

              {passiveIncome > 0 && (
                <g>
                  <TooltipProvider delayDuration={300}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <g>
                          <circle
                            cx={tankWidth + 80}
                            cy={120}
                            r={25}
                            fill="none"
                            stroke="oklch(0.65 0.15 155)"
                            strokeWidth={2}
                            opacity={0.6}
                          />
                          <line
                            x1={tankWidth + 55}
                            y1={120}
                            x2={tankWidth / 2 + 70}
                            y2={120}
                            stroke="url(#passiveIncomeFlow)"
                            strokeWidth={Math.max(3, Math.min(passiveIncome / 1000, 10))}
                            strokeLinecap="round"
                          />
                          <line
                            x1={tankWidth / 2 + 70}
                            y1={120}
                            x2={tankWidth / 2 + 70}
                            y2={90}
                            stroke="url(#passiveIncomeFlow)"
                            strokeWidth={Math.max(3, Math.min(passiveIncome / 1000, 10))}
                            strokeLinecap="round"
                          />
                        </g>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">Ingreso Pasivo (Inversiones)</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </g>
              )}

              <g transform={`translate(50, 80)`}>
                <rect
                  x={0}
                  y={0}
                  width={tankWidth}
                  height={tankHeight}
                  fill="none"
                  stroke="oklch(0.55 0.01 240)"
                  strokeWidth={3}
                  rx={8}
                  filter={isFinancialFreedom ? "url(#glow)" : undefined}
                />

                <motion.rect
                  x={0}
                  y={tankHeight - waterHeight}
                  width={tankWidth}
                  height={waterHeight}
                  fill="url(#waterGradient)"
                  rx={8}
                  initial={false}
                  animate={{ y: tankHeight - waterHeight, height: waterHeight }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />

                {isFinancialFreedom && (
                  <motion.rect
                    x={0}
                    y={tankHeight - waterHeight}
                    width={tankWidth}
                    height={waterHeight}
                    fill="oklch(0.65 0.15 155)"
                    opacity={0.2}
                    rx={8}
                    animate={{
                      opacity: [0.2, 0.4, 0.2]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                )}

                <text
                  x={tankWidth / 2}
                  y={tankHeight / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-foreground font-display font-bold text-3xl"
                >
                  {level.toFixed(0)}%
                </text>
              </g>

              {expenses > 0 && (
                <g>
                  <TooltipProvider delayDuration={300}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <g>
                          <path
                            d={`M ${tankWidth / 2 + 50} ${tankHeight + 80} 
                                Q ${tankWidth / 2 + 50} ${tankHeight + 100} 
                                  ${tankWidth / 2 + 50} ${tankHeight + 120}`}
                            fill="none"
                            stroke="oklch(0.55 0.01 240)"
                            strokeWidth={Math.max(3, Math.min(expenses / 1500, 10))}
                            strokeLinecap="round"
                            opacity={0.6}
                          />

                          <motion.circle
                            cx={tankWidth / 2 + 50}
                            cy={tankHeight + 100}
                            r={3}
                            fill="oklch(0.45 0.13 240)"
                            animate={{
                              cy: [tankHeight + 85, tankHeight + 120],
                              opacity: [1, 0]
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              ease: "easeIn"
                            }}
                          />
                        </g>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">Gastos (Grifo abierto)</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </g>
              )}
            </svg>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs font-medium">Tinaco Principal</p>
            <p className="text-xs text-muted-foreground">Representa tu liquidez disponible</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {isFinancialFreedom && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-2 bg-success/10 border-2 border-success rounded-lg"
        >
          <p className="text-sm font-semibold text-success text-center">
            🎉 ¡Libertad Financiera Alcanzada!
          </p>
          <p className="text-xs text-muted-foreground text-center">
            Tus ingresos pasivos cubren tus gastos
          </p>
        </motion.div>
      )}
    </div>
  )
}
