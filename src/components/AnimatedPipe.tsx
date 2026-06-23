import { motion } from "framer-motion"

interface AnimatedPipeProps {
  x1: number
  y1: number
  x2: number
  y2: number
  amount: number
  color: string
  gradientId: string
  direction?: 'horizontal' | 'vertical' | 'diagonal'
  isActive: boolean
}

export function AnimatedPipe({
  x1,
  y1,
  x2,
  y2,
  amount,
  color,
  gradientId,
  direction = 'horizontal',
  isActive
}: AnimatedPipeProps) {
  const baseWidth = 6
  const maxWidth = 20
  const width = Math.max(baseWidth, Math.min(baseWidth + (amount / 3000), maxWidth))
  
  const baseDuration = 2
  const minDuration = 0.4
  const duration = Math.max(minDuration, baseDuration - (amount / 30000))

  if (!isActive || amount === 0) {
    return (
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="oklch(0.85 0.01 240)"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.2}
        strokeDasharray="5,5"
      />
    )
  }

  return (
    <>
      <defs>
        <linearGradient
          id={gradientId}
          x1={direction === 'horizontal' ? '0%' : '50%'}
          y1={direction === 'vertical' ? '0%' : '50%'}
          x2={direction === 'horizontal' ? '100%' : '50%'}
          y2={direction === 'vertical' ? '100%' : '50%'}
        >
          <stop offset="0%" style={{ stopColor: color, stopOpacity: 0 }} />
          <stop offset="30%" style={{ stopColor: color, stopOpacity: 0.6 }} />
          <stop offset="50%" style={{ stopColor: color, stopOpacity: 0.95 }} />
          <stop offset="70%" style={{ stopColor: color, stopOpacity: 0.6 }} />
          <stop offset="100%" style={{ stopColor: color, stopOpacity: 0 }} />
          <animate
            attributeName={direction === 'horizontal' ? 'x1' : 'y1'}
            from="-100%"
            to="100%"
            dur={`${duration}s`}
            repeatCount="indefinite"
          />
          <animate
            attributeName={direction === 'horizontal' ? 'x2' : 'y2'}
            from="0%"
            to="200%"
            dur={`${duration}s`}
            repeatCount="indefinite"
          />
        </linearGradient>

        <filter id={`glow-${gradientId}`}>
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={width + 4}
        strokeLinecap="round"
        opacity={0.15}
      />

      <motion.line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={`url(#${gradientId})`}
        strokeWidth={width}
        strokeLinecap="round"
        filter={`url(#glow-${gradientId})`}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />

      {Array.from({ length: Math.min(Math.ceil(amount / 2000), 8) }).map((_, i) => {
        const offset = (i / 8) * 100
        const animDelay = i * 0.15
        
        return (
          <motion.circle
            key={i}
            r={width / 2.5}
            fill={color}
            opacity={0.7}
            initial={false}
            animate={
              direction === 'horizontal'
                ? { cx: [x1, x2], cy: y1 }
                : { cx: x1, cy: [y1, y2] }
            }
            transition={{
              duration: duration,
              repeat: Infinity,
              ease: "linear",
              delay: animDelay
            }}
          />
        )
      })}
    </>
  )
}
