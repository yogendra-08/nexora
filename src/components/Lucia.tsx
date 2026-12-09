export type LuciaMood = 'smile' | 'talk' | 'wink'

interface Props {
  /** Rendered width in CSS pixels (avatar is square; the bust keeps its aspect ratio). */
  size?: number
  /** 'avatar' = round head-and-shoulders crop. 'bust' = the full character cut-out. */
  variant?: 'avatar' | 'bust'
  /** smile = idle, talk = gentle speaking motion, wink = a small wave/tilt. */
  mood?: LuciaMood
  className?: string
  alt?: string
  eager?: boolean
}

/** Native aspect ratio of the full character image (1289 x 1221). */
const BUST_RATIO = 1221 / 1289

/**
 * Lucia — NEXORA's guide, rendered from the character artwork in /public/lucia/.
 * To change her appearance replace those files (see README > "Replacing Lucia").
 */
export function Lucia({ size = 56, variant = 'avatar', mood = 'smile', className = '', alt = 'Lucia, your NEXORA guide', eager = true }: Props) {
  const isAvatar = variant === 'avatar'
  const base = '/lucia/'
  const src = isAvatar ? `${base}lucia-avatar-256.webp` : `${base}lucia-bust-360.webp`
  const srcSet = isAvatar
    ? `${base}lucia-avatar-128.webp 128w, ${base}lucia-avatar-256.webp 256w, ${base}lucia-avatar-384.webp 384w`
    : `${base}lucia-bust-360.webp 360w, ${base}lucia-bust-720.webp 720w`
  const height = isAvatar ? size : Math.round(size * BUST_RATIO)
  return (
    <img
      className={`lucia lucia--${variant} lucia--${mood} ${className}`}
      src={src}
      srcSet={srcSet}
      sizes={`${size}px`}
      width={size}
      height={height}
      alt={alt}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
