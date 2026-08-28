import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useTexture } from '@react-three/drei'
import { MeshBasicNodeMaterial, SRGBColorSpace, Vector2, Vector3 } from 'three'
import {
  materialColor,
  max,
  mix,
  positionWorld,
  pow,
  smoothstep,
  texture as textureNode,
  uniform,
} from 'three/tsl'
import { damp } from 'maath/easing'
import {
  ASSETS,
  MAX_DELTA,
  PRESS_SMOOTHING,
  PULSE_COUNT,
  STATIC_MESH_NAME,
} from './config.js'
import useKeyboardInput from './useKeyboardInput.js'

const DOWN = new Vector3(0, -1, 0)

// glTF UVs are y-down, and the bakes are already sRGB.
function configureTexture(map) {
  map.flipY = false
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
}

// Nothing here is lit. `base` is the board with the backlight off, `rgb` with it
// on, and a press opens an expanding window onto the lit one. See the README.
export default function Keyboard({ onReady, isActive, onKeyPress, settings }) {
  const {
    defaultLighting,
    keyPressDepth,
    lightingIntensity,
    pressedKeyDimming,
    pulseDuration,
    pulseEasingStrength,
    pulseFeather,
    pulseRadius,
  } = settings

  const { scene } = useGLTF(ASSETS.model, true)
  const baseMap = useTexture(ASSETS.base, configureTexture)
  const rgbMap = useTexture(ASSETS.rgb, configureTexture)

  // Mutated in place, so changing a setting never rebuilds the node graph.
  const uniforms = useMemo(
    () => ({
      defaultLighting: uniform(0),
      lightingIntensity: uniform(2),
      easingStrength: uniform(3),
      feather: uniform(0.08),
      radius: uniform(0.15),
    }),
    [],
  )

  useEffect(() => {
    uniforms.defaultLighting.value = defaultLighting
    uniforms.lightingIntensity.value = lightingIntensity
    uniforms.easingStrength.value = pulseEasingStrength
    uniforms.feather.value = pulseFeather
    uniforms.radius.value = pulseRadius
  }, [
    uniforms,
    defaultLighting,
    lightingIntensity,
    pulseEasingStrength,
    pulseFeather,
    pulseRadius,
  ])

  const { material, pulses } = useMemo(() => {
    // Progress starts finished, so nothing glows until a key is pressed.
    const slots = Array.from({ length: PULSE_COUNT }, () => ({
      center: uniform(new Vector2()),
      progress: uniform(1),
    }))

    const surface = positionWorld.xz

    const contributions = slots.map(({ center, progress }) => {
      const eased = pow(progress.oneMinus(), uniforms.easingStrength).oneMinus()
      const radius = mix(0, uniforms.radius, eased)
      const distance = surface.sub(center).length()
      const disc = smoothstep(radius, radius.add(uniforms.feather), distance).oneMinus()
      return disc.mul(eased.oneMinus())
    })

    // max, not a sum: overlapping presses stay bright instead of blowing out.
    const combined = contributions.reduce((a, b) => max(a, b))
    const pulseBlend = combined.mul(uniforms.lightingIntensity)
    const blend = mix(pulseBlend, uniforms.lightingIntensity, uniforms.defaultLighting)

    const nodeMaterial = new MeshBasicNodeMaterial()
    // materialColor is what the per-key dimming in useFrame writes into.
    nodeMaterial.colorNode = mix(
      textureNode(baseMap).rgb,
      textureNode(rgbMap).rgb,
      blend,
    ).mul(materialColor)

    return { material: nodeMaterial, pulses: slots }
  }, [baseMap, rgbMap, uniforms])

  useEffect(() => () => material.dispose(), [material])

  // Every top-level mesh is one key, named after its KeyboardEvent.code, plus a
  // single `static` mesh for the chassis.
  const keys = useMemo(
    () =>
      scene.children
        .filter((child) => child.isMesh)
        .map(({ name, geometry, rotation, position, quaternion }) => {
          const isStatic = name === STATIC_MESH_NAME
          return {
            name,
            geometry,
            rotation,
            rest: position.clone(),
            // Rows are tilted, so "down" is the cap's own axis, not world -Y.
            axis: DOWN.clone().applyQuaternion(quaternion),
            depth: 0,
            object: null,
            isStatic,
            // Caps clone the material so they can be dimmed independently.
            material: isStatic ? material : material.clone(),
          }
        }),
    [scene, material],
  )

  useEffect(
    () => () => {
      for (const key of keys) if (!key.isStatic) key.material.dispose()
    },
    [keys],
  )

  const nextPulse = useRef(0)

  const emitPulse = useCallback(
    (code) => {
      const key = keys.find(({ name }) => name === code)
      if (!key) return

      const pulse = pulses[nextPulse.current]
      pulse.center.value.set(key.rest.x, key.rest.z)
      pulse.progress.value = 0
      nextPulse.current = (nextPulse.current + 1) % pulses.length
    },
    [keys, pulses],
  )

  const handlePress = useCallback(
    (code) => {
      emitPulse(code)
      onKeyPress?.(code)
    },
    [emitPulse, onKeyPress],
  )

  const input = useKeyboardInput({ enabled: isActive, onPress: handlePress })

  const announced = useRef(false)

  useFrame((_, rawDelta) => {
    if (!announced.current) {
      announced.current = true
      onReady?.()
    }

    const delta = Math.min(rawDelta, MAX_DELTA)

    for (const pulse of pulses) {
      if (pulse.progress.value >= 1) continue
      pulse.progress.value = Math.min(1, pulse.progress.value + delta / pulseDuration)
    }

    for (const key of keys) {
      const target = input.pressed.current.has(key.name) ? keyPressDepth : 0
      if (target === 0 && key.depth === 0) continue

      damp(key, 'depth', target, PRESS_SMOOTHING, delta)
      key.object?.position.copy(key.rest).addScaledVector(key.axis, key.depth)

      if (key.isStatic) continue
      // Darkens toward the bottom of the throw, faking the contact shadow.
      const travel = Math.min(1, key.depth / keyPressDepth)
      key.material.color.setScalar(1 - travel * pressedKeyDimming)
    }
  })

  return (
    <group>
      {keys.map((key) => (
        <mesh
          key={key.name}
          ref={(object) => {
            key.object = object
          }}
          name={key.name}
          geometry={key.geometry}
          material={key.material}
          position={key.rest}
          rotation={key.rotation}
          {...(key.isStatic ? null : input.pointerEvents)}
        />
      ))}
    </group>
  )
}

useGLTF.preload(ASSETS.model, true)
useTexture.preload(ASSETS.base)
useTexture.preload(ASSETS.rgb)
