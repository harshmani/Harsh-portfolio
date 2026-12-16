'use client'

import { ReactElement, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { supportsWebGL, WebGLSafeBoundary } from '@/components/three/SpaceScene'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

function buildArchitecturalLineGeometries() {
  // 1. Ribbed Rotunda / Dome Lattice (Hero centerpiece that opens overhead as you scroll)
  const domeGeo = new THREE.EdgesGeometry(new THREE.SphereGeometry(2.6, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56))
  // 2. Inner GeodesicVault
  const innerVaultGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.55, 1))
  // 3. Drafting Floor Ring / Perspective Compass Plane
  const compassRingGeo = new THREE.EdgesGeometry(new THREE.RingGeometry(1.15, 3.85, 36, 4))
  // 4. Classical Archway Frame reused along the Z-corridor walkthrough
  const archShape = new THREE.Shape()
  const w = 3.6
  const h = 2.6
  archShape.moveTo(-w, -2.1)
  archShape.lineTo(-w, h * 0.35)
  archShape.absarc(0, h * 0.35, w, Math.PI, 0, true)
  archShape.lineTo(w, -2.1)
  archShape.lineTo(w - 0.32, -2.1)
  archShape.lineTo(w - 0.32, h * 0.35)
  archShape.absarc(0, h * 0.35, w - 0.32, 0, Math.PI, false)
  archShape.lineTo(-(w - 0.32), -2.1)
  archShape.closePath()
  const archGeo = new THREE.EdgesGeometry(new THREE.ExtrudeGeometry(archShape, { depth: 0.22, bevelEnabled: false, curveSegments: 22 }))
  // 5. Slender Fluted Column
  const columnGeo = new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.11, 0.14, 4.6, 8, 1))
  // 6. Drafting Grid Floor Lines
  const gridPoints: number[] = []
  for (let i = -8; i <= 8; i += 1) {
    const x = i * 1.15
    gridPoints.push(x, -2.15, 8, x, -2.15, -18)
  }
  for (let z = 8; z >= -18; z -= 1.6) {
    gridPoints.push(-9.2, -2.15, z, 9.2, -2.15, z)
  }
  const floorGridGeo = new THREE.BufferGeometry()
  floorGridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPoints, 3))

  // 7. Delicate Stippled Ink Dust Points
  const dotCount = 120
  const dotArr = new Float32Array(dotCount * 3)
  for (let i = 0; i < dotCount; i += 1) {
    const seed = i + 1
    dotArr[i * 3] = Math.sin(seed * 91.7) * 6.5
    dotArr[i * 3 + 1] = Math.cos(seed * 53.3) * 3.6
    dotArr[i * 3 + 2] = 6 - (seed / dotCount) * 24
  }
  const dotsGeo = new THREE.BufferGeometry()
  dotsGeo.setAttribute('position', new THREE.BufferAttribute(dotArr, 3))

  // 8. Pediment / Drafting Elevation Box
  const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(5.6, 3.8, 0.08))

  return { domeGeo, innerVaultGeo, compassRingGeo, archGeo, columnGeo, floorGridGeo, dotsGeo, frameGeo }
}

interface ArchSceneProps {
  lightMode: boolean
  isMobile: boolean
  reduce: boolean
}

function InkArchitectureScene({ lightMode, isMobile, reduce }: ArchSceneProps): ReactElement {
  const { camera } = useThree()
  const scrollRef = useRef(0)
  const smoothScrollRef = useRef(0)
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const introRef = useRef(0)

  const heroGroupRef = useRef<THREE.Group>(null)
  const innerVaultRef = useRef<THREE.Group>(null)
  const corridorRef = useRef<THREE.Group>(null)
  const bayRefs = useRef<Array<THREE.Group | null>>([])
  const ringARef = useRef<THREE.Mesh>(null)
  const ringBRef = useRef<THREE.Mesh>(null)
  const inkDustRef = useRef<THREE.Points>(null)

  const geos = useMemo(() => buildArchitecturalLineGeometries(), [])

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose())
    }
  }, [geos])

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / max))
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      pointerRef.current.tx = e.clientX / Math.max(1, window.innerWidth) - 0.5
      pointerRef.current.ty = e.clientY / Math.max(1, window.innerHeight) - 0.5
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  const primaryInk = lightMode ? '#111111' : '#F7F7F5'
  const secondaryInk = lightMode ? '#4D4D49' : '#C8C8C4'
  const washInk = lightMode ? '#333331' : '#E4E4E0'

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    // Smooth hero architectural construction on initial load (0 -> 1 over ~1.8s)
    introRef.current = reduce ? 1 : Math.min(1, introRef.current + dt * 0.58)
    const easeIntro = 1 - Math.pow(1 - introRef.current, 3)

    smoothScrollRef.current += (scrollRef.current - smoothScrollRef.current) * 0.075
    const sp = smoothScrollRef.current

    const p = pointerRef.current
    p.x += (p.tx - p.x) * 0.05
    p.y += (p.ty - p.y) * 0.05

    const t = state.clock.elapsedTime

    // The existing stippled flecks drift gently with the pointer like loose ink dust.
    // Rotating the small point cloud avoids per-particle CPU updates and buffer uploads.
    if (inkDustRef.current) {
      inkDustRef.current.rotation.y = Math.sin(t * 0.16) * 0.035 + p.x * 0.035
      inkDustRef.current.rotation.x = Math.cos(t * 0.13) * 0.018 + p.y * 0.02
    }

    // Hero rotunda shifts cleanly from right side of Hero -> full-screen centered background while scrolling
    if (heroGroupRef.current) {
      const heroOffsetX = isMobile ? 0 : THREE.MathUtils.lerp(1.55, 0, Math.min(1, sp * 6.5))
      const heroOffsetY = THREE.MathUtils.lerp(-0.15, 0.35, Math.min(1, sp * 4))
      const constructScale = (isMobile ? 0.62 : 0.84) * (0.45 + easeIntro * 0.55) * (1 + sp * 0.65)
      heroGroupRef.current.position.set(heroOffsetX, heroOffsetY, -0.5 - sp * 1.4)
      heroGroupRef.current.scale.setScalar(constructScale)
      heroGroupRef.current.rotation.y = t * 0.08 + sp * Math.PI * 1.15 + p.x * 0.25
      heroGroupRef.current.rotation.x = 0.14 + Math.sin(t * 0.25) * 0.03 + p.y * 0.12
    }

    if (innerVaultRef.current) {
      innerVaultRef.current.rotation.y = -t * 0.14 - sp * 2.2
      innerVaultRef.current.rotation.z = Math.sin(t * 0.2) * 0.15 + sp * 0.8
    }

    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.1 + sp * 1.6
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.07 - sp * 1.3
    }

    // Progressive Z-corridor bays assemble smoothly as visitor scrolls through the site
    bayRefs.current.forEach((bay, idx) => {
      if (!bay) return
      const threshold = 0.04 + idx * 0.15
      const localBuild = THREE.MathUtils.clamp((sp - threshold) / 0.16, 0, 1)
      const smoothBuild = 1 - Math.pow(1 - localBuild, 3)
      const baseScale = 0.32 + smoothBuild * 0.68
      bay.scale.set(baseScale, baseScale, 1)
      bay.visible = easeIntro > 0.2 && (idx === 0 || localBuild > 0.01)
      bay.position.y = THREE.MathUtils.lerp(-1.4, 0, smoothBuild)
    })

    // Subtle walkthrough camera forward travel through the 3D pen-and-ink architecture
    const targetZ = THREE.MathUtils.lerp(7.6, -10.8, sp)
    const targetX = Math.sin(sp * Math.PI * 2) * 0.35 + p.x * 0.55
    const targetY = THREE.MathUtils.lerp(0.15, 0.55, Math.sin(sp * Math.PI)) - p.y * 0.32
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.06)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.07)
    camera.lookAt(0, 0.05, targetZ - 6.5)

    // Keep corridor gently fading near footer so mountain panorama takes center stage
    if (corridorRef.current) {
      const fadeAtFooter = THREE.MathUtils.clamp((1 - sp) / 0.14, 0.18, 1)
      corridorRef.current.visible = fadeAtFooter > 0.05
    }
  })

  const corridorZ = [-2.2, -5.8, -9.4, -13.0, -16.6]
  const lineOpacity = lightMode ? 0.20 : 0.17
  const accentLineOpacity = lightMode ? 0.28 : 0.23
  const washOpacity = lightMode ? 0.045 : 0.032

  return (
    <group>
      {/* Hero & Centerpiece Ribbed Architectural Rotunda */}
      <group ref={heroGroupRef}>
        {/* Ribbed Dome */}
        <lineSegments geometry={geos.domeGeo} position={[0, -0.35, 0]}>
          <lineBasicMaterial color={primaryInk} transparent opacity={accentLineOpacity} depthWrite={false} />
        </lineSegments>

        {/* Faint watercolor wash inside dome */}
        <mesh position={[0, -0.35, 0]}>
          <sphereGeometry args={[2.52, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshBasicMaterial color={washInk} transparent opacity={washOpacity} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>

        {/* Inner rotating geodesic vault */}
        <group ref={innerVaultRef} position={[0, 0.35, 0]}>
          <lineSegments geometry={geos.innerVaultGeo}>
            <lineBasicMaterial color={secondaryInk} transparent opacity={accentLineOpacity * 0.85} depthWrite={false} />
          </lineSegments>
        </group>

        {/* Colonnade pillars forming circular pavilion */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i / 8) * Math.PI * 2
          return (
            <lineSegments
              key={i}
              geometry={geos.columnGeo}
              position={[Math.cos(angle) * 2.55, -2.1, Math.sin(angle) * 2.55]}
            >
              <lineBasicMaterial color={primaryInk} transparent opacity={lineOpacity * 0.85} depthWrite={false} />
            </lineSegments>
          )
        })}

        {/* Drafting Compass Base Ring */}
        <lineSegments geometry={geos.compassRingGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.05, 0]}>
          <lineBasicMaterial color={secondaryInk} transparent opacity={lineOpacity} depthWrite={false} />
        </lineSegments>

        {/* Tilted Orbital Drafting Rings */}
        <mesh ref={ringARef} rotation={[1.08, 0.2, -0.2]}>
          <torusGeometry args={[3.15, 0.012, 6, 72]} />
          <meshBasicMaterial color={primaryInk} transparent opacity={accentLineOpacity * 0.8} depthWrite={false} />
        </mesh>
        <mesh ref={ringBRef} rotation={[0.72, -0.28, 0.55]}>
          <torusGeometry args={[3.55, 0.008, 5, 72]} />
          <meshBasicMaterial color={secondaryInk} transparent opacity={lineOpacity * 0.72} depthWrite={false} />
        </mesh>
      </group>

      {/* Scroll-Constructed 3D Architectural Walkthrough Corridor */}
      <group ref={corridorRef}>
        {/* Perspective Drafting Grid Floor */}
        <lineSegments geometry={geos.floorGridGeo}>
          <lineBasicMaterial color={primaryInk} transparent opacity={lightMode ? 0.11 : 0.08} depthWrite={false} />
        </lineSegments>

        {/* Sequential Classical Archway Bays that assemble as user scrolls */}
        {corridorZ.map((z, idx) => (
          <group
            key={z}
            ref={(el) => { bayRefs.current[idx] = el }}
            position={[0, 0, z]}
          >
            <lineSegments geometry={geos.archGeo}>
              <lineBasicMaterial color={idx % 2 === 0 ? primaryInk : secondaryInk} transparent opacity={lineOpacity * 0.9} depthWrite={false} />
            </lineSegments>
            {/* Architectural elevation drafting frame behind each arch */}
            <lineSegments geometry={geos.frameGeo} position={[0, 0.5, -0.45]}>
              <lineBasicMaterial color={secondaryInk} transparent opacity={lineOpacity * 0.45} depthWrite={false} />
            </lineSegments>
            {/* Paired side colonnade pillars */}
            <lineSegments geometry={geos.columnGeo} position={[-4.25, 0.1, 0]}>
              <lineBasicMaterial color={primaryInk} transparent opacity={lineOpacity * 0.72} depthWrite={false} />
            </lineSegments>
            <lineSegments geometry={geos.columnGeo} position={[4.25, 0.1, 0]}>
              <lineBasicMaterial color={primaryInk} transparent opacity={lineOpacity * 0.72} depthWrite={false} />
            </lineSegments>
          </group>
        ))}

        {/* Stippled floating ink flecks along the walkthrough depth */}
        <points ref={inkDustRef} geometry={geos.dotsGeo}>
          <pointsMaterial
            color={primaryInk}
            size={0.045}
            transparent
            opacity={lightMode ? 0.28 : 0.34}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      </group>
    </group>
  )
}

export default function SiteArchitecture3DBg(): ReactElement | null {
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const mode = useAppSelector((s) => s.theme.mode)
  const reduce = useSafeReducedMotion()
  const [ready, setReady] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)

  useEffect(() => {
    if (lowFx || reduce) return
    if (
      'connection' in navigator &&
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    ) {
      return
    }
    if (!supportsWebGL()) return
    setIsMobile(window.matchMedia('(max-width: 767px)').matches)
    setReady(true)

    const onResize = () => setIsMobile(window.matchMedia('(max-width: 767px)').matches)
    const onVisibility = () => setTabHidden(document.hidden)
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [lowFx, reduce])

  if (!ready || lowFx || reduce) return null

  return (
    <WebGLSafeBoundary>
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Suspense fallback={null}>
          <Canvas
            frameloop={tabHidden ? 'never' : 'always'}
            dpr={isMobile ? 0.75 : 1}
            camera={{ position: [0, 0.15, 7.6], fov: 44, near: 0.1, far: 45 }}
            gl={{ alpha: true, antialias: !isMobile, powerPreference: 'low-power' }}
            style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            <InkArchitectureScene
              lightMode={mode === 'daybreak'}
              isMobile={isMobile}
              reduce={reduce}
            />
          </Canvas>
        </Suspense>
      </div>
    </WebGLSafeBoundary>
  )
}
