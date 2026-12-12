import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  fill: 'none',
  viewBox: '0 0 24 24',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export const ArrowRight = (props: IconProps) => (
  <svg {...base} {...props}><path d="M4 12h15m-5-6 6 6-6 6" /></svg>
)
export const Close = (props: IconProps) => (
  <svg {...base} {...props}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const Menu = (props: IconProps) => (
  <svg {...base} {...props}><path d="M3.5 8h17M3.5 16h17" /></svg>
)
export const Search = (props: IconProps) => (
  <svg {...base} {...props}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
)
export const Plus = (props: IconProps) => (
  <svg {...base} {...props}><path d="M12 5v14M5 12h14" /></svg>
)
export const Minus = (props: IconProps) => (
  <svg {...base} {...props}><path d="M5 12h14" /></svg>
)
export const Trash = (props: IconProps) => (
  <svg {...base} {...props}><path d="M5 7h14M9.5 7V4.5h5V7M7 7l1 12.5h8L17 7M10.5 11v5M13.5 11v5" /></svg>
)
export const ChevronDown = (props: IconProps) => (
  <svg {...base} {...props}><path d="m6 9 6 6 6-6" /></svg>
)
export const Check = (props: IconProps) => (
  <svg {...base} {...props}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
)
/** Golf flag on a pin: the Dingersville bag icon. */
export const FlagBag = (props: IconProps) => (
  <svg {...base} {...props}><path d="M8 21V3.5m0 0c2.4-1.3 4.6-1.3 6.6 0 1.5.9 2.8.9 4.4 0v7.2c-1.6.9-2.9.9-4.4 0-2-1.3-4.2-1.3-6.6 0M5 21h6" /></svg>
)
export const Zoom = (props: IconProps) => (
  <svg {...base} {...props}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5" /></svg>
)
export const ChevronLeft = (props: IconProps) => (
  <svg {...base} {...props}><path d="m14.5 6-6 6 6 6" /></svg>
)
export const ChevronRight = (props: IconProps) => (
  <svg {...base} {...props}><path d="m9.5 6 6 6-6 6" /></svg>
)
export const Sliders = (props: IconProps) => (
  <svg {...base} {...props}><path d="M4 7h9m4 0h3M4 17h3m4 0h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>
)
