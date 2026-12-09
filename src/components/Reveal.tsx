import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useReveal } from '../hooks/ui'

interface Props {
  as?: ElementType
  delay?: number
  className?: string
  children: ReactNode
  style?: CSSProperties
  [k: string]: unknown
}

/** Scroll-reveal wrapper (CSS transition, respects prefers-reduced-motion). */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, style, ...rest }: Props) {
  const [ref, shown] = useReveal<HTMLElement>()
  return (
    <Tag ref={ref} className={`reveal ${shown ? 'is-in' : ''} ${className}`} style={{ ...style, transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}
