/** Generated artwork is stored as `<base>-480.webp`, `<base>-960.webp`, `<base>-1600.webp`. */
export const ART_WIDTHS = [480, 960, 1600] as const

export function artSrcSet(base: string): string {
  return ART_WIDTHS.map((w) => `${base}-${w}.webp ${w}w`).join(', ')
}

export function artSrc(base: string, w: (typeof ART_WIDTHS)[number] = 960): string {
  return `${base}-${w}.webp`
}
