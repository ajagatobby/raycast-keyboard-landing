// Every bare `three` import is aliased here (see vite.config.js). `three/webgpu`
// bundles its own copy of the core classes, so resolving both would put two
// incompatible Texture/BufferGeometry classes into one scene graph.
export * from 'three/webgpu'

// WebGL-only exports `three/webgpu` omits. drei's barrel imports these at module
// load (softShadows, useBoxProjectedEnv); a missing named export is a hard error,
// so they're stubbed rather than dropped. Nothing here renders through them.
export const ShaderChunk = {}
export const ShaderLib = {}
export const UniformsLib = {}
export const UniformsUtils = {
  clone: (uniforms) => structuredClone(uniforms),
  merge: (list) => Object.assign({}, ...list),
}
export const WebGLUtils = {}

const webglOnly = (name) => {
  throw new Error(
    `${name} is not available: this app renders through WebGPURenderer.`,
  )
}

export class WebGLRenderer {
  constructor() {
    webglOnly('WebGLRenderer')
  }
}

export class WebGLCubeRenderTarget {
  constructor() {
    webglOnly('WebGLCubeRenderTarget')
  }
}
