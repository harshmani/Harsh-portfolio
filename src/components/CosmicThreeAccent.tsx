'use client'

import { ReactElement, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useAppSelector } from '@/store/hooks'

/** A single, low-detail 3D planet accent behind the existing hero portrait. */
export default function CosmicThreeAccent(): ReactElement {
  const hostRef = useRef<HTMLDivElement>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useEffect(() => {
    const host = hostRef.current
    if (!host || lowFx) return
    const compactDevice = window.matchMedia('(max-width: 640px)').matches
    const lowerPowerDevice = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
    const lightweightMode = compactDevice || lowerPowerDevice
    if ('connection' in navigator && (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lightweightMode ? 1 : 1.35))
    renderer.setSize(host.clientWidth, host.clientHeight)
    renderer.setClearColor(0x000000, 0)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 30)
    camera.position.z = 5.2

    const planet = new THREE.Group()
    scene.add(planet)
    scene.add(new THREE.AmbientLight(0x8bbcff, 1.15))
    const keyLight = new THREE.PointLight(0x8b5cf6, 3.2, 12)
    keyLight.position.set(2, 2.5, 3)
    scene.add(keyLight)
    const rimLight = new THREE.PointLight(0x22d3ee, 2, 10)
    rimLight.position.set(-3, -1.5, 1.5)
    scene.add(rimLight)

    // Small, deterministic star field shares the hero renderer and stops
    // drawing whenever the hero leaves view.
    const starCount = lightweightMode ? 56 : 150
    const starPositions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount; i += 1) {
      const seed = i + 1
      starPositions[i * 3] = Math.sin(seed * 127.1) * 3.8
      starPositions[i * 3 + 1] = Math.sin(seed * 311.7) * 3.2
      starPositions[i * 3 + 2] = -1.5 - ((seed * 37) % 100) / 22
    }
    const starsGeometry = new THREE.BufferGeometry()
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const starsMaterial = new THREE.PointsMaterial({
      color: 0xb8c9ff,
      size: 0.022,
      transparent: true,
      opacity: 0.62,
      sizeAttenuation: true,
      depthWrite: false,
    })
    const stars = new THREE.Points(starsGeometry, starsMaterial)
    scene.add(stars)

    const coreGeometry = new THREE.IcosahedronGeometry(1.08, lightweightMode ? 3 : 4)
    const coreMaterial = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vec3 n = normalize(vNormal);
          float flow = sin(vPosition.y * 5.2 + sin(vPosition.x * 3.8 + uTime * 0.34) * 1.1 - uTime * 0.25);
          float bands = smoothstep(-0.72, 0.82, flow);
          float rim = pow(1.0 - max(dot(n, vec3(0.0, 0.0, 1.0)), 0.0), 2.1);
          vec3 deep = vec3(0.11, 0.10, 0.38);
          vec3 violet = vec3(0.43, 0.27, 0.95);
          vec3 cyan = vec3(0.19, 0.78, 0.96);
          vec3 color = mix(deep, violet, bands * 0.82);
          color = mix(color, cyan, smoothstep(0.72, 1.0, flow) * 0.56 + rim * 0.42);
          gl_FragColor = vec4(color, 0.94);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
    })
    const core = new THREE.Mesh(coreGeometry, coreMaterial)
    planet.add(core)

    const shellGeometry = new THREE.SphereGeometry(1.12, 28, 20)
    const shellMaterial = new THREE.MeshBasicMaterial({
      color: 0x70d9ff,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    })
    planet.add(new THREE.Mesh(shellGeometry, shellMaterial))

    const ringGeometry = new THREE.TorusGeometry(1.48, 0.012, 5, lightweightMode ? 64 : 96)
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x97a4ff, transparent: true, opacity: 0.46 })
    const ring = new THREE.Mesh(ringGeometry, ringMaterial)
    ring.rotation.set(1.08, 0.12, -0.22)
    planet.add(ring)
    const farRingGeometry = new THREE.TorusGeometry(1.76, 0.008, 4, lightweightMode ? 64 : 96)
    const farRingMaterial = new THREE.MeshBasicMaterial({
      color: 0x6c7dff,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
    const farRing = new THREE.Mesh(farRingGeometry, farRingMaterial)
    farRing.rotation.set(0.74, -0.3, 0.58)
    planet.add(farRing)
    planet.scale.setScalar(0.74)

    let frame = 0
    let visible = true
    let disposed = false
    let previousTime = 0
    let pointerX = 0
    let pointerY = 0
    let targetX = 0
    let targetY = 0
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const rect = host.getBoundingClientRect()
      const within = event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom
      targetX = within ? ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) : 0
      targetY = within ? ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) : 0
    }
    const draw = (time: number) => {
      if (disposed || !visible || document.hidden) return
      if (time - previousTime >= (lightweightMode ? 40 : 32)) {
        previousTime = time
        pointerX += (targetX - pointerX) * 0.035
        pointerY += (targetY - pointerY) * 0.035
        coreMaterial.uniforms.uTime.value = time * 0.001
        planet.rotation.y += (time * 0.00009 + pointerX * 0.14 - planet.rotation.y) * 0.018
        planet.rotation.x += (Math.sin(time * 0.00018) * 0.08 + pointerY * 0.14 - planet.rotation.x) * 0.035
        ring.rotation.z += 0.00025
        farRing.rotation.z -= 0.00018
        stars.rotation.z += 0.000025
        camera.position.x += (pointerX * 0.12 - camera.position.x) * 0.025
        camera.position.y += (-pointerY * 0.12 - camera.position.y) * 0.025
        camera.lookAt(0, 0, 0)
        keyLight.position.x = 2 + pointerX * 0.32
        renderer.render(scene, camera)
      }
      frame = window.requestAnimationFrame(draw)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !document.hidden && !frame) frame = window.requestAnimationFrame(draw)
      if (!visible && frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
    }, { threshold: 0.01 })
    observer.observe(host)
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const resizeObserver = new ResizeObserver(() => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      if (!document.hidden) renderer.render(scene, camera)
    })
    resizeObserver.observe(host)

    const onVisibility = () => {
      if (document.hidden && frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      } else if (!document.hidden && visible && !frame) {
        frame = window.requestAnimationFrame(draw)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    if (visible && !document.hidden) frame = window.requestAnimationFrame(draw)

    return () => {
      disposed = true
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibility)
      if (frame) window.cancelAnimationFrame(frame)
      coreGeometry.dispose()
      coreMaterial.dispose()
      shellGeometry.dispose()
      shellMaterial.dispose()
      ringGeometry.dispose()
      ringMaterial.dispose()
      farRingGeometry.dispose()
      farRingMaterial.dispose()
      starsGeometry.dispose()
      starsMaterial.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [lowFx])

  return <div ref={hostRef} className="cosmic-three-accent" aria-hidden="true" />
}
