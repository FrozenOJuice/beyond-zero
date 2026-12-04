import { lazy, type ComponentType } from 'react'

export class GraphicsModuleError extends Error {}

export function lazyGraphics<Props extends object>(
  load: () => Promise<{ default: ComponentType<Props> }>,
) {
  return lazy(async () => {
    try {
      return await load()
    } catch (cause) {
      throw new GraphicsModuleError('A graphics module could not load', {
        cause,
      })
    }
  })
}
