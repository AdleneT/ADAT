'use client'
// Scène du noyau : rendu WebGPU (repli WebGL2 automatique de three/webgpu), matériaux en TSL.
// - Fondu au noir par dissolution de bruit, calculé dans le shader (plein écran, en espace écran).
// - Noyau procédural : icosphère déformée par un bruit animé, liseré orange en bord.
// - Disque de particules animé entièrement sur le GPU (aucun calcul par particule côté CPU).
// - Modules choisis en orbite ; leurs étiquettes DOM sont projetées à chaque image.
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, extend, useFrame, useThree, type ThreeToJSXElements } from '@react-three/fiber'
import * as THREE from 'three/webgpu'
import {
  Fn, abs, attribute, color, cos, float, mix, mx_noise_float, mx_noise_vec3, normalLocal, normalView, oneMinus,
  positionLocal, positionViewDirection, pow, screenUV, sin, smoothstep, time, uniform, vec3, vec4,
} from 'three/tsl'
import { progress } from '@/engine/progress'
import { color as tokens } from '@/design/tokens'
import { darknessOf } from './darkness'

declare module '@react-three/fiber' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ThreeElements extends ThreeToJSXElements<typeof THREE> {}
}
extend(THREE as unknown as Parameters<typeof extend>[0])

export interface CoreSceneProps {
  count: number
  modules: { id: string; name: string }[]
  labels: React.RefObject<(HTMLElement | null)[]>
  offset: number
  active: number
  dark?: boolean
  running: boolean
}


const SIGNAL = new THREE.Color(tokens.signal)
const PAPER = new THREE.Color(tokens.paper)
const KERNEL = new THREE.Color(tokens.kernel)
// Bord gauche réservé au texte : particules et anneaux s'effacent avant d'y entrer (bureau seulement).
const fadeX = uniform(0.4)
const leftFade = () => smoothstep(fadeX, fadeX.add(0.14), screenUV.x)

function Rig({ offset }: { offset: number }) {
  const { camera, size } = useThree()
  useFrame(() => {
    const p = progress['noyau'] ?? 0
    const a = -0.6 + p * Math.PI * 1.15
    const r = 8.6 - Math.sin(p * Math.PI) * 1.6
    const el = 0.9 + Math.sin(p * Math.PI * 1.3) * 1.1
    camera.position.set(Math.sin(a) * r, el, Math.cos(a) * r)
    camera.lookAt(0, 0, 0)
    const cam = camera as THREE.PerspectiveCamera
    if (offset) cam.setViewOffset(size.width, size.height, -size.width * offset, 0, size.width, size.height)
    else cam.clearViewOffset()
  })
  return null
}

function Dissolve({ q }: { q: { value: number } }) {
  const { mat, u } = useMemo(() => {
    const u = uniform(0)
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false })
    m.vertexNode = vec4(positionLocal.xy, 0, 1)
    const n = mx_noise_float(vec3(screenUV.x.mul(6), screenUV.y.mul(3.4), time.mul(0.15))).mul(0.5).add(0.5)
    const front = smoothstep(u.sub(0.04), u, n)
    const a = oneMinus(front)
    m.opacityNode = a.add(front.mul(oneMinus(front)).mul(4)).clamp(0, 1)
    // Liseré orange sur le front de dissolution.
    m.colorNode = mix(color(KERNEL), color(SIGNAL), front.mul(oneMinus(front)).mul(4).clamp(0, 1))
    return { mat: m, u }
  }, [])
  useFrame(() => {
    // u va de -0.05 à 1.05 pour couvrir tout l'écran aux extrêmes.
    u.value = q.value * 1.1 - 0.05
  })
  return (
    <mesh renderOrder={-10} frustumCulled={false} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}

function Kernel({ q }: { q: { value: number } }) {
  const group = useRef<THREE.Group>(null)
  const { core, wire, heart } = useMemo(() => {
    const n = mx_noise_float(positionLocal.mul(1.7).add(time.mul(0.22)))
    const disp = positionLocal.add(normalLocal.mul(n.mul(0.16)))
    const fres = pow(oneMinus(abs(normalView.dot(positionViewDirection))), 3.2)
    const bands = smoothstep(0.92, 1, sin(n.mul(40)).mul(0.5).add(0.5))
    // Transparents (opacité 1) pour passer après la dissolution plein écran, qui est elle-même transparente.
    const core = new THREE.MeshBasicNodeMaterial({ transparent: true })
    core.positionNode = disp
    core.colorNode = mix(color('#191917'), color(SIGNAL), fres.mul(0.9)).add(color(PAPER).mul(bands.mul(0.22)))
    const wire = new THREE.MeshBasicNodeMaterial({ wireframe: true, transparent: true, depthWrite: false })
    wire.positionNode = positionLocal.mul(1.12).add(normalLocal.mul(n.mul(0.08)))
    wire.colorNode = color(PAPER)
    wire.opacityNode = float(0.05)
    const heart = new THREE.MeshBasicNodeMaterial({ transparent: true })
    heart.colorNode = color(SIGNAL).mul(sin(time.mul(2.2)).mul(0.25).add(1.05))
    return { core, wire, heart }
  }, [])
  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    g.rotation.y += dt * 0.12
    const s = 0.4 + q.value * 0.6
    g.scale.setScalar(s)
  })
  return (
    <group ref={group}>
      <mesh material={core}>
        <icosahedronGeometry args={[1, 40]} />
      </mesh>
      <mesh material={wire}>
        <icosahedronGeometry args={[1, 6]} />
      </mesh>
      <mesh material={heart}>
        <sphereGeometry args={[0.22, 24, 16]} />
      </mesh>
    </group>
  )
}

function Particles({ count, q }: { count: number; q: { value: number } }) {
  const { geo, mat } = useMemo(() => {
    // Graine par particule : rayon, angle de départ, hauteur ; puis vitesse et phase.
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const band = Math.random()
      const r = 1.55 + Math.pow(Math.random(), 1.6) * 2.1 + (band > 0.8 ? 0.3 : 0)
      pos[i * 3] = r
      pos[i * 3 + 1] = Math.random() * Math.PI * 2
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.18 * r * (Math.random() < 0.15 ? 4 : 1)
      seed[i * 2] = 0.25 + Math.random() * 0.6
      seed[i * 2 + 1] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('seed', new THREE.BufferAttribute(seed, 2))
    const s = attribute('seed', 'vec2')
    const mat = new THREE.PointsNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    mat.positionNode = Fn(() => {
      const r = positionLocal.x
      const a = positionLocal.y.add(time.mul(s.x).div(r))
      const h = positionLocal.z.add(sin(a.mul(3).add(s.y.mul(6.28))).mul(0.04))
      const p = vec3(cos(a).mul(r), h, sin(a).mul(r))
      return p.add(mx_noise_vec3(p.mul(0.5).add(time.mul(0.08))).mul(0.12))
    })()
    mat.colorNode = mix(color(PAPER).mul(0.55), color(SIGNAL), smoothstep(0.93, 0.94, s.y))
    mat.opacityNode = leftFade().mul(0.85)
    return { geo, mat }
  }, [count])
  const pts = useRef<THREE.Points>(null)
  useFrame(() => {
    if (!pts.current) return
    pts.current.visible = q.value > 0.02
    pts.current.scale.setScalar(0.6 + q.value * 0.4)
  })
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  return <points ref={pts} geometry={geo} material={mat} frustumCulled={false} rotation={[0.32, 0, 0.08]} />
}

function Orbit({ modules, labels, active, q }: { modules: CoreSceneProps['modules']; labels: CoreSceneProps['labels']; active: number; q: { value: number } }) {
  const group = useRef<THREE.Group>(null)
  const nodes = useRef<(THREE.Mesh | null)[]>([])
  const { camera, size } = useThree()
  const mats = useMemo(() => {
    const on = new THREE.MeshBasicNodeMaterial({ transparent: true })
    on.colorNode = color(SIGNAL)
    on.opacityNode = leftFade()
    const off = new THREE.MeshBasicNodeMaterial({ transparent: true })
    off.colorNode = color(PAPER)
    off.opacityNode = leftFade()
    const ring = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })
    ring.colorNode = color(PAPER)
    ring.opacityNode = leftFade().mul(0.12)
    return { on, off, ring }
  }, [])
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    g.rotation.y += dt * 0.05
    const n = modules.length
    nodes.current.forEach((m, i) => {
      if (!m) return
      const ring = 2.0 + (i % 3) * 0.4
      const a = (i / Math.max(1, n)) * Math.PI * 2
      m.position.set(Math.cos(a) * ring, Math.sin(a * 2) * 0.25, Math.sin(a) * ring)
      m.rotation.x += dt * 0.6
      m.rotation.y += dt * 0.4
      m.material = i === active ? mats.on : mats.off
      m.scale.setScalar((i === active ? 1.6 : 1) * (0.3 + q.value * 0.7))
      const el = labels.current?.[i]
      if (el) {
        m.getWorldPosition(v)
        v.project(camera)
        const x = (v.x * 0.5 + 0.5) * size.width
        const y = (-v.y * 0.5 + 0.5) * size.height
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`
        const fx = fadeX.value < 0 ? 1 : x / size.width > fadeX.value + 0.06 ? 1 : 0
        el.style.opacity = String(q.value > 0.6 && v.z < 1 ? fx : 0)
        el.style.pointerEvents = fx ? 'auto' : 'none'
        el.dataset.back = v.z > 0.985 ? '1' : ''
      }
    })
  })
  return (
    <group ref={group} rotation={[0.32, 0, 0.08]}>
      {[2.0, 2.4, 2.8].map((r) => (
        <mesh key={r} rotation={[Math.PI / 2, 0, 0]} material={mats.ring}>
          <ringGeometry args={[r - 0.004, r + 0.004, 160]} />
        </mesh>
      ))}
      {modules.map((m, i) => (
        <mesh key={m.id} ref={(el) => { nodes.current[i] = el }} material={mats.off}>
          <boxGeometry args={[0.09, 0.09, 0.09]} />
        </mesh>
      ))}
    </group>
  )
}

function Driver({ q, dark, fade }: { q: { value: number }; dark?: boolean; fade: number }) {
  useFrame(() => {
    fadeX.value = fade
    q.value = dark ? 1 : darknessOf(progress['noyau'] ?? 0)
  })
  return null
}

export default function CoreScene({ count, modules, labels, offset, active, dark, running }: CoreSceneProps) {
  const q = useMemo(() => ({ value: 0 }), [])
  return (
    <Canvas
      className="core-canvas"
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'never'}
      camera={{ fov: 38, near: 0.1, far: 60, position: [0, 1, 7.4] }}
      gl={async (props) => {
        const r = new THREE.WebGPURenderer({ ...(props as object), antialias: true, alpha: true })
        await r.init()
        r.setClearColor(0x000000, 0)
        return r
      }}
      events={undefined}
    >
      <Driver q={q} dark={dark} fade={offset ? 0.4 : -1} />
      <Rig offset={offset} />
      <Dissolve q={q} />
      <Kernel q={q} />
      <Particles count={count} q={q} />
      <Orbit modules={modules} labels={labels} active={active} q={q} />
    </Canvas>
  )
}
