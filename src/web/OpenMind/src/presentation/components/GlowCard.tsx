import type { ReactNode } from 'react'
import BorderGlow from './BorderGlow'

interface GlowCardProps {
  children: ReactNode
  className?: string
  bodyClassName?: string
}

export default function GlowCard({ children, className = '', bodyClassName = '' }: GlowCardProps) {
  return (
    <BorderGlow
      className={`glow-card ${className}`.trim()}
      glowColor="268 90 78"
      backgroundColor="var(--c-0f0c16)"
      borderRadius={20}
      glowRadius={28}
      coneSpread={25}
      colors={['#c084fc', '#a78bfa', '#8b5cf6']}
    >
      <div className={`glow-body ${bodyClassName}`.trim()}>{children}</div>
    </BorderGlow>
  )
}
