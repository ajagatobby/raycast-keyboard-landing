export const CAMERA = { position: [0, 4.5, 0], fov: 20 }

export const CAMERA_REST = [0, 3.5, 1.5]
export const CAMERA_LOOK_AT = [0, 0, 0]
export const CAMERA_SMOOTHING = 0.5

// Clamped so a stalled tab can't teleport the animation on the next frame.
export const MAX_DELTA = 1 / 30

export const PULSE_COUNT = 10

export const PRESS_SMOOTHING = 0.0175

export const DEFAULTS = {
  defaultLighting: 0,
  keyPressDepth: 0.025,
  lightingIntensity: 2,
  pressedKeyDimming: 0.4,
  pulseDuration: 0.9,
  pulseEasingStrength: 3,
  pulseFeather: 0.08,
  pulseRadius: 0.15,
}

export const RANGES = {
  defaultLighting: [0, 1, 0.01],
  keyPressDepth: [0.001, 0.1, 0.001],
  lightingIntensity: [0, 3, 0.1],
  pressedKeyDimming: [0, 1, 0.01],
  pulseDuration: [0.1, 3, 0.1],
  pulseEasingStrength: [0.1, 10, 0.1],
  pulseFeather: [0.001, 0.3, 0.001],
  pulseRadius: [0, 1, 0.01],
}

export const ASSETS = {
  model: '/models/keyboard.glb',
  base: '/textures/base.jpg',
  rgb: '/textures/rgb.jpg',
  audio: '/audio/switches.ogg',
  audioFallback: '/audio/switches.mp3',
  bg: '/images/scene-bg.webp',
  staticKeyboard: '/images/keyboard-static.webp',
}

// Below this width the scene isn't mounted at all; StaticScene takes over.
export const SCENE_MEDIA_QUERY = '(min-width: 1001px)'

export const STATIC_MESH_NAME = 'static'
