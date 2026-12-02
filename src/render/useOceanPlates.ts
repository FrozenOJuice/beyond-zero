import { useWindowImages } from './useWindowImages'
import { oceanStops } from './deepWater'

export function useOceanPlates(position: number, succession: number | null) {
  const wanted = oceanStops
    .filter((e) => Math.abs(position - e.anchor) < 1.03)
    .map((e) => e.image)
  if (
    wanted.includes('/media/abyss.webp') &&
    succession !== null &&
    succession < 2
  ) {
    wanted.push(
      succession === 0
        ? '/media/abyss-early.webp'
        : '/media/abyss-enrichment.webp',
    )
  }
  return useWindowImages(wanted.join('|'))
}
