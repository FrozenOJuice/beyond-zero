import type { Material } from 'three'

// The habitat pass is composited over a directional water column. Far objects
// must lose coverage as well as colour, or fogged terrain still occludes it.
const prepared = new WeakSet<Material>()
export function attenuateInWater(
  material: Material,
  range: 'terrain' | 'reef detail' = 'terrain',
) {
  if (prepared.has(material)) return
  prepared.add(material)
  if (range === 'reef detail') {
    // Blend distant colonies over the shelf so their fading silhouettes
    // leave the seabed visible through them.
    material.transparent = true
    material.forceSinglePass = true
  }
  const compile = material.onBeforeCompile.bind(material)
  const key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-water-range-' + range
  const [fadeStart, fadeEnd] =
    range === 'reef detail' ? ['12.', '32.'] : ['13.', '49.']
  material.onBeforeCompile = (shader, renderer) => {
    compile(shader, renderer)
    shader.vertexShader =
      'varying float waterRange;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nwaterRange=length(mvPosition.xyz);',
      )
    shader.fragmentShader =
      'varying float waterRange;\n' +
      shader.fragmentShader.replace(
        '#include <fog_fragment>',
        `#include <fog_fragment>
      float transmission=1.-smoothstep(${fadeStart},${fadeEnd},waterRange);
      if(transmission<=0.)discard;
      gl_FragColor.a*=transmission;
      ${material.transparent ? '' : 'gl_FragColor.rgb*=transmission;'}`,
      )
  }
}

export const marginalSand = `
vec3 shelfSand(sampler2D substrate,vec3 p){
  vec3 grains=texture2D(substrate,p.xz*.16+p.y*.08).rgb;
  return vec3(.28,.31,.27)*(.68+.68*dot(grains,vec3(.25,.55,.20)));
}
`
