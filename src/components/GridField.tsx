import { useEffect, useRef, useState } from 'react'
import type { Material, Object3D } from 'three'
import { gsap, ScrollTrigger } from '../motion.ts'

type ThreeModule = typeof import('three')

function disposeTree(root: Object3D) {
  const materials = new Set<Material>()
  root.traverse((node) => {
    const mesh = node as Object3D & {
      geometry?: { dispose: () => void }
      material?: Material | Material[]
    }
    mesh.geometry?.dispose()
    const list = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []
    list.forEach((item) => {
      if (materials.has(item)) return
      materials.add(item)
      item.dispose()
    })
  })
}

function mount(THREE: ThreeModule, host: HTMLDivElement, onFirstFrame: () => void) {
  const lime = '#cde66f'
  const limeHex = 0xcde66f
  const mono = '500 15px "IBM Plex Mono", ui-monospace, monospace'
  const display = '500 38px "Space Grotesk", sans-serif'

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0x121514, 10, 26)
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  camera.position.set(0, 1.1, 10)
  camera.lookAt(0, 0, 0)
  const rig = new THREE.Group()
  scene.add(rig)

  const ambient = new THREE.AmbientLight(0x88a398, 0.9)
  scene.add(ambient)
  const key = new THREE.DirectionalLight(0xffffff, 0.9)
  key.position.set(3, 6, 6)
  scene.add(key)
  const glow = new THREE.PointLight(limeHex, 1.6, 14)
  glow.position.set(0, 1, 4)
  scene.add(glow)

  const textures: InstanceType<ThreeModule['CanvasTexture']>[] = []

  const live = (width: number, height: number, paint: (context: CanvasRenderingContext2D, w: number, h: number, t: number) => void) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    textures.push(texture)
    return {
      texture,
      draw(time: number) {
        if (!context) return
        paint(context, width, height, time)
        texture.needsUpdate = true
      },
    }
  }

  const screen = {
    mark: '#cde66f',
    paper: '#0e1311',
    panel: '#16201c',
    ink: '#e8efe9',
    mute: '#8fa29a',
    track: '#2c3f37',
    bar: '#35574a',
    line: '#26332e',
    notch: '#000000',
    button: '#cde66f',
    buttonText: '#121514',
  }
  const chassis: InstanceType<ThreeModule['MeshStandardMaterial']>[] = []
  const outlines: InstanceType<ThreeModule['LineBasicMaterial']>[] = []
  const shardMaterials: InstanceType<ThreeModule['MeshBasicMaterial']>[] = []
  let painted = 0

  const round = (context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number, fill: string) => {
    context.fillStyle = fill
    context.beginPath()
    context.roundRect(x, y, w, h, radius)
    context.fill()
  }

  const dash = live(1024, 640, (context, w, h, time) => {
    context.fillStyle = screen.paper
    context.fillRect(0, 0, w, h)
    context.fillStyle = screen.panel
    context.fillRect(0, 0, w, 52)
    ;[screen.track, screen.track, screen.mark].forEach((color, index) => {
      context.fillStyle = color
      context.beginPath()
      context.arc(28 + index * 22, 26, 6, 0, Math.PI * 2)
      context.fill()
    })
    round(context, 300, 14, 420, 24, 4, screen.paper)
    context.fillStyle = screen.panel
    context.fillRect(0, 52, 150, h - 52)
    for (let index = 0; index < 6; index += 1) {
      const active = index === Math.floor(time / 2) % 6
      round(context, 20, 84 + index * 44, active ? 110 : 80 + ((index * 17) % 30), 14, 3, active ? screen.mark : screen.track)
    }
    const figures = [`$${Math.trunc(48210 + time * 37).toLocaleString()}`, `${1204 + Math.trunc(time * 1.3)}`, '99.98%']
    for (let index = 0; index < 3; index += 1) {
      round(context, 180 + index * 272, 80, 252, 104, 6, screen.panel)
      context.fillStyle = screen.mute
      context.font = mono
      context.fillText(['REVENUE', 'ORDERS', 'UPTIME'][index], 198 + index * 272, 110)
      context.fillStyle = index === 0 ? screen.mark : screen.ink
      context.font = display
      context.fillText(figures[index], 198 + index * 272, 160)
    }
    round(context, 180, 208, 520, 380, 6, screen.panel)
    for (let index = 0; index < 16; index += 1) {
      const amount = 0.25 + 0.75 * (Math.sin(time * 1.4 + index * 0.6) * 0.5 + 0.5)
      round(context, 206 + index * 30, 560 - amount * 300, 18, amount * 300, 2, index === Math.floor(time * 3) % 16 ? screen.mark : screen.bar)
    }
    round(context, 724, 208, 276, 380, 6, screen.panel)
    context.strokeStyle = screen.mark
    context.lineWidth = 3
    context.beginPath()
    for (let index = 0; index <= 40; index += 1) {
      const px = 744 + index * 5.6
      const py = 330 + Math.sin(index * 0.35 + time * 1.5) * 40 + Math.sin(index * 0.9 + time) * 14
      if (index) context.lineTo(px, py)
      else context.moveTo(px, py)
    }
    context.stroke()
    for (let index = 0; index < 4; index += 1) {
      round(context, 744, 430 + index * 34, 150 + ((index * 53 + time * 20) % 80), 10, 3, screen.track)
    }
  })

  const phone = live(400, 800, (context, w, h, time) => {
    context.fillStyle = screen.paper
    context.fillRect(0, 0, w, h)
    round(context, 150, 18, 100, 22, 11, screen.notch)
    context.fillStyle = screen.ink
    context.font = '500 30px "Space Grotesk", sans-serif'
    context.textAlign = 'left'
    context.fillText('Today', 28, 96)
    context.lineWidth = 14
    context.strokeStyle = screen.line
    context.beginPath()
    context.arc(200, 230, 70, 0, Math.PI * 2)
    context.stroke()
    context.strokeStyle = screen.mark
    context.beginPath()
    context.arc(200, 230, 70, -1.57, -1.57 + Math.PI * 2 * (0.5 + 0.45 * Math.sin(time * 0.8)))
    context.stroke()
    context.fillStyle = screen.ink
    context.font = '500 28px "IBM Plex Mono", ui-monospace, monospace'
    context.textAlign = 'center'
    context.fillText(`${Math.round(50 + 45 * Math.sin(time * 0.8))}%`, 200, 240)
    context.textAlign = 'left'
    for (let index = 0; index < 4; index += 1) {
      round(context, 28, 350 + index * 72, 344, 58, 8, screen.panel)
      round(context, 44, 368 + index * 72, 22, 22, 11, index === Math.floor(time / 1.5) % 4 ? screen.mark : screen.track)
      round(context, 80, 370 + index * 72, 150 - index * 14, 10, 3, screen.ink)
      round(context, 80, 390 + index * 72, 100, 8, 3, screen.bar)
    }
    round(context, 28, 680, 344, 64, 10, screen.button)
    context.fillStyle = screen.buttonText
    context.font = '500 20px "Space Grotesk", sans-serif'
    context.textAlign = 'center'
    context.fillText('Confirm booking', 200, 720)
    context.textAlign = 'left'
  })

  const bot = live(640, 378, (context, w, h, time) => {
    context.fillStyle = screen.paper
    context.fillRect(0, 0, w, h)
    context.fillStyle = screen.panel
    context.fillRect(0, 0, w, 56)
    context.fillStyle = screen.mark
    context.beginPath()
    context.arc(36, 28, 14, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = screen.ink
    context.font = '500 18px "Space Grotesk", sans-serif'
    context.textAlign = 'left'
    context.fillText('Mahber Bot', 62, 34)
    const cycle = time % 8
    round(context, 330, 76, 280, 46, 10, screen.track)
    context.fillStyle = screen.ink
    context.font = '16px "Space Grotesk", sans-serif'
    context.fillText('Book a table for two', 348, 105)
    if (cycle > 1) {
      round(context, 30, 142, 340, 46, 10, screen.panel)
      context.fillStyle = screen.ink
      context.fillText('Sure. What time works?', 48, 171)
    }
    if (cycle > 2.5) {
      round(context, 440, 208, 170, 46, 10, screen.track)
      context.fillStyle = screen.ink
      context.fillText('7:30 tonight', 458, 237)
    }
    if (cycle > 4) {
      round(context, 30, 274, 400, 64, 10, screen.panel)
      context.fillStyle = screen.mark
      context.fillText('Confirmed', 48, 302)
      context.fillStyle = screen.mute
      context.fillText('Table 4 · 7:30 PM', 48, 324)
    } else if ((cycle > 1 && cycle <= 2.5) || (cycle > 2.5 && cycle <= 4)) {
      round(context, 30, 274, 84, 40, 10, screen.panel)
      for (let index = 0; index < 3; index += 1) {
        context.fillStyle = Math.floor(time * 4) % 3 === index ? screen.mark : screen.bar
        context.beginPath()
        context.arc(54 + index * 18, 294, 4, 0, Math.PI * 2)
        context.fill()
      }
    }
  })

  const faceBox = (width: number, height: number, depth: number, screen: { texture: InstanceType<ThreeModule['CanvasTexture']> }) => {
    const side = new THREE.MeshStandardMaterial({ color: 0x223630, roughness: 0.55, metalness: 0.3 })
    chassis.push(side)
    const front = new THREE.MeshBasicMaterial({ map: screen.texture })
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), [side, side, side, side, front, side])
    const edgeMaterial = new THREE.LineBasicMaterial({ color: limeHex, transparent: true, opacity: 0.35 })
    outlines.push(edgeMaterial)
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), edgeMaterial)
    mesh.add(edges)
    return mesh
  }

  const placePiece = (
    mesh: InstanceType<ThreeModule['Mesh']>,
    position: [number, number, number],
    rotation: [number, number, number],
  ) => {
    const group = new THREE.Group()
    group.add(mesh)
    group.position.set(position[0], position[1], position[2])
    group.rotation.set(rotation[0], rotation[1], rotation[2])
    group.userData.mesh = mesh
    rig.add(group)
    return group
  }

  const site = placePiece(faceBox(4.8, 3, 0.14, dash), [-0.5, 0.5, 0], [0.04, -0.3, 0.02])
  const handset = placePiece(faceBox(1.3, 2.6, 0.12, phone), [2.75, -0.1, 1.3], [0.05, -0.5, -0.04])
  const chat = placePiece(faceBox(2.4, 1.42, 0.1, bot), [-2.1, -1.55, 1.9], [-0.04, 0.32, 0.03])
  const pieces = [site, handset, chat]

  const floor = new THREE.GridHelper(40, 40, 0x2f4a40, 0x1c2824)
  floor.position.y = -2.6
  scene.add(floor)
  const wall = new THREE.GridHelper(40, 40, 0x1f2d27, 0x18221e)
  wall.rotation.x = Math.PI / 2
  wall.position.z = -6
  scene.add(wall)

  const count = 260
  const pointPositions = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    pointPositions[index * 3] = (Math.random() - 0.5) * 16
    pointPositions[index * 3 + 1] = (Math.random() - 0.5) * 8
    pointPositions[index * 3 + 2] = (Math.random() - 0.5) * 10 - 1
  }
  const pointGeometry = new THREE.BufferGeometry()
  pointGeometry.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3))
  const pointMaterial = new THREE.PointsMaterial({ color: limeHex, size: 0.035, transparent: true, opacity: 0.55 })
  const points = new THREE.Points(pointGeometry, pointMaterial)
  rig.add(points)

  const paintGrid = (helper: InstanceType<ThreeModule['GridHelper']>, color1: number, color2: number) => {
    const colors = helper.geometry.getAttribute('color')
    const first = new THREE.Color(color1)
    const rest = new THREE.Color(color2)
    const divisions = 40
    const center = divisions / 2
    let vertex = 0
    for (let index = 0; index <= divisions; index += 1) {
      const color = index === center ? first : rest
      for (let corner = 0; corner < 4; corner += 1) {
        colors.setXYZ(vertex, color.r, color.g, color.b)
        vertex += 1
      }
    }
    colors.needsUpdate = true
  }

  const applySceneTheme = () => {
    const light = document.documentElement.dataset.theme === 'light'
    screen.mark = light ? '#3f5a12' : '#cde66f'
    screen.paper = light ? '#ffffff' : '#0e1311'
    screen.panel = light ? '#eef3ef' : '#16201c'
    screen.ink = light ? '#14241c' : '#e8efe9'
    screen.mute = light ? '#5c7268' : '#8fa29a'
    screen.track = light ? '#d5e3da' : '#2c3f37'
    screen.bar = light ? '#b7c9bf' : '#35574a'
    screen.line = light ? '#8eaa9e' : '#26332e'
    screen.notch = light ? '#14241c' : '#000000'
    screen.button = light ? '#c6e15c' : '#cde66f'
    screen.buttonText = light ? '#14241c' : '#121514'
    const fog = scene.fog as InstanceType<ThreeModule['Fog']>
    fog.color.set(light ? 0xf4f7f3 : 0x121514)
    paintGrid(floor, light ? 0x9bb5a8 : 0x2f4a40, light ? 0xd7e4dc : 0x1c2824)
    paintGrid(wall, light ? 0xc3d4cb : 0x1f2d27, light ? 0xe7efea : 0x18221e)
    ambient.color.set(light ? 0xfffaf2 : 0x88a398)
    ambient.intensity = light ? 1.4 : 0.9
    key.intensity = light ? 1.2 : 0.9
    glow.color.set(light ? 0xd4ee74 : limeHex)
    glow.intensity = light ? 0.55 : 1.6
    pointMaterial.color.set(light ? 0x5f7a18 : limeHex)
    pointMaterial.opacity = light ? 0.45 : 0.55
    chassis.forEach((material) => {
      material.color.set(light ? 0xa9c0b4 : 0x223630)
      material.roughness = light ? 0.45 : 0.55
      material.metalness = light ? 0.12 : 0.3
    })
    outlines.forEach((material) => {
      material.color.set(light ? 0x3f5a12 : limeHex)
      material.opacity = light ? 0.8 : 0.35
    })
    shardMaterials.forEach((material) => material.color.set(light ? 0x5f7a18 : limeHex))
    dash.draw(painted)
    phone.draw(painted)
    bot.draw(painted)
  }

  const shards = [0, 1, 2, 3, 4, 5].map((index) => {
    const geometry = index % 2 ? new THREE.OctahedronGeometry(0.16) : new THREE.BoxGeometry(0.24, 0.24, 0.24)
    const material = new THREE.MeshBasicMaterial({ color: limeHex, wireframe: true, transparent: true, opacity: 0.8 })
    shardMaterials.push(material)
    const shard = new THREE.Mesh(geometry, material)
    shard.userData = { radius: 3.4 + index * 0.35, speed: 0.25 + index * 0.07, phase: index * 1.1, y: -1 + index * 0.5 }
    rig.add(shard)
    return shard
  })

  applySceneTheme()
  let themeObserver: MutationObserver | null = new MutationObserver(applySceneTheme)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  const layout = () => {
    const width = host.clientWidth
    const height = host.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const aspect = width / height
    if (aspect > 1.15) {
      rig.position.set(1.4, 0.35, 0)
      rig.scale.setScalar(Math.min(0.9, aspect / 1.8))
    } else {
      rig.position.set(0, 1.5, -1)
      rig.scale.setScalar(0.6)
    }
    camera.updateProjectionMatrix()
  }
  layout()
  const observer = new ResizeObserver(layout)
  observer.observe(host)

  const tags = {
    site: host.querySelector<HTMLElement>('[data-k="site"]'),
    phone: host.querySelector<HTMLElement>('[data-k="phone"]'),
    bot: host.querySelector<HTMLElement>('[data-k="bot"]'),
  }
  const anchors: Array<[InstanceType<ThreeModule['Group']>, [number, number, number], HTMLElement | null]> = [
    [site, [-1.2, 1.85, 0.1], tags.site],
    [handset, [0.3, 1.55, 0.1], tags.phone],
    [chat, [-0.9, -0.85, 0.1], tags.bot],
  ]
  const projected = new THREE.Vector3()
  const placeTags = () => {
    const width = host.clientWidth
    const height = host.clientHeight
    if (!width || !height) return
    anchors.forEach(([group, offset, tag]) => {
      if (!tag) return
      const mesh = group.userData.mesh as InstanceType<ThreeModule['Mesh']>
      projected.set(offset[0], offset[1], offset[2])
      mesh.localToWorld(projected)
      projected.project(camera)
      const x = Math.min(Math.max((projected.x * 0.5 + 0.5) * width, 12), width - 132)
      const y = Math.min(Math.max((-projected.y * 0.5 + 0.5) * height, 36), height - 12)
      tag.style.transform = `translate(${x}px, ${y}px) translate(-4px, -100%)`
    })
  }

  pieces.forEach((group, index) => {
    const mesh = group.userData.mesh as InstanceType<ThreeModule['Object3D']>
    gsap.from(group.position, {
      x: group.position.x + (index ? 4 : -5),
      y: group.position.y + 3,
      z: group.position.z - 6,
      duration: 2,
      ease: 'expo.out',
      delay: 0.15 + index * 0.22,
    })
    gsap.from(group.rotation, {
      y: group.rotation.y + (index % 2 ? -1.6 : 1.6),
      x: group.rotation.x + 0.8,
      duration: 2.2,
      ease: 'expo.out',
      delay: 0.15 + index * 0.22,
    })
    gsap.from(group.scale, {
      x: 0.01,
      y: 0.01,
      z: 0.01,
      duration: 1.6,
      ease: 'back.out(1.4)',
      delay: 0.15 + index * 0.22,
    })
    gsap.to(mesh.position, {
      y: 0.12 + index * 0.04,
      duration: 3 + index * 0.7,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
      delay: 2.4,
    })
  })
  gsap.from(pointMaterial, { opacity: 0, duration: 2, delay: 0.6 })
  const tagNodes = anchors.map((entry) => entry[2]).filter((tag): tag is HTMLElement => Boolean(tag))
  gsap.to(tagNodes, { opacity: 1, duration: 0.8, stagger: 0.2, delay: 2 })

  const tiltY = gsap.quickTo(rig.rotation, 'y', { duration: 1.2, ease: 'power3' })
  const tiltX = gsap.quickTo(rig.rotation, 'x', { duration: 1.2, ease: 'power3' })
  const glowX = gsap.quickTo(glow.position, 'x', { duration: 0.8, ease: 'power3' })
  const glowY = gsap.quickTo(glow.position, 'y', { duration: 0.8, ease: 'power3' })

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const meshes = pieces.map((group) => group.userData.mesh as InstanceType<ThreeModule['Mesh']>)
  const keys = ['site', 'phone', 'bot'] as const
  let hot = -1
  const hero = host.closest('.hero')
  const copyEl = hero?.querySelector<HTMLElement>('.hero-copy') ?? null
  const metaEl = hero?.querySelector<HTMLElement>('.hero-meta') ?? null
  const onMove = (event: PointerEvent) => {
    const bounds = host.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const inside =
      event.clientX >= bounds.left &&
      event.clientX <= bounds.right &&
      event.clientY >= bounds.top &&
      event.clientY <= bounds.bottom
    const mx = (event.clientX - bounds.left) / bounds.width - 0.5
    const my = (event.clientY - bounds.top) / bounds.height - 0.5
    tiltY(inside ? mx * 0.5 : 0)
    tiltX(inside ? my * 0.2 : 0)
    glowX(inside ? mx * 8 : 0)
    glowY(inside ? 1 - my * 4 : 1)

    const rect = host.getBoundingClientRect()
    const over =
      rect.width > 0 &&
      rect.height > 0 &&
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom
    const next = (() => {
      if (!over) return -1
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(meshes, false)[0]
      return hit ? meshes.indexOf(hit.object as InstanceType<ThreeModule['Mesh']>) : -1
    })()
    if (next === hot) return
    hot = next
    host.style.cursor = hot < 0 ? '' : 'pointer'
    meshes.forEach((mesh, index) => {
      const on = index === hot
      const scale = on ? 1.07 : 1
      gsap.to(mesh.scale, { x: scale, y: scale, z: scale, duration: 0.5, ease: 'power3.out', overwrite: 'auto' })
      const edge = mesh.children[0] as InstanceType<ThreeModule['LineSegments']>
      gsap.to(edge.material, { opacity: on ? 1 : 0.35, duration: 0.4, overwrite: 'auto' })
      const tag = tags[keys[index]]
      if (tag) tag.style.borderColor = on ? lime : ''
    })
  }
  window.addEventListener('pointermove', onMove)

  let explode = 0
  let onVisibility = () => {}
  let intersection: IntersectionObserver | null = null
  const scrollTrigger = ScrollTrigger.create({
    trigger: hero ?? host,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.6,
    onUpdate: (self) => {
      explode = self.progress
    },
  })

  let stopped = false
  let active = true
  let raf = 0
  let lastPaint = 0
  const clock = new THREE.Clock()
  const spreadX = [-1.3, 1.9, -1.1]
  const spreadZ = [-2, 1.4, 1.8]
  const spreadYaw = [0.5, -0.4, 0.5]
  const draw = () => {
    const time = clock.getElapsedTime()
    painted = time
    if (time - lastPaint > 1 / 24) {
      dash.draw(time)
      phone.draw(time)
      bot.draw(time)
      lastPaint = time
    }
    shards.forEach((shard) => {
      const spin = shard.userData as { radius: number; speed: number; phase: number; y: number }
      const angle = time * spin.speed + spin.phase
      shard.position.set(Math.cos(angle) * spin.radius - 0.5, spin.y + Math.sin(angle * 2) * 0.25, Math.sin(angle) * spin.radius * 0.6)
      shard.rotation.x = time * 0.6
      shard.rotation.y = time * 0.8
      shard.position.x *= 1 + explode * 0.5
      shard.position.z *= 1 + explode * 0.5
    })
    points.rotation.y = time * 0.02
    floor.position.z = (time * 0.3) % 1
    pieces.forEach((group, index) => {
      const mesh = group.userData.mesh as InstanceType<ThreeModule['Mesh']>
      mesh.position.x = spreadX[index] * explode
      mesh.position.z = spreadZ[index] * explode
      mesh.rotation.y = spreadYaw[index] * explode * 0.6
    })
    camera.position.z = 10 + explode * 2.2
    floor.position.y = -2.6 - explode * 0.6
    const fade = Math.max(0, 1 - explode * 1.6)
    if (copyEl) {
      copyEl.style.opacity = String(fade)
      copyEl.style.pointerEvents = explode > 0.5 ? 'none' : ''
    }
    if (metaEl) metaEl.style.opacity = String(fade)
    placeTags()
    renderer.render(scene, camera)
  }

  const release = () => {
    stopped = true
    active = false
    cancelAnimationFrame(raf)
    scrollTrigger.kill()
    themeObserver?.disconnect()
    observer.disconnect()
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('visibilitychange', onVisibility)
    intersection?.disconnect()
    pieces.forEach((group) => {
      const mesh = group.userData.mesh as InstanceType<ThreeModule['Object3D']>
      gsap.killTweensOf([group.position, group.rotation, group.scale, mesh.position, mesh.scale])
      const edge = mesh.children[0] as InstanceType<ThreeModule['LineSegments']> | undefined
      if (edge) gsap.killTweensOf(edge.material)
    })
    gsap.killTweensOf([pointMaterial, rig.rotation, glow.position, tagNodes])
    if (copyEl) {
      copyEl.style.opacity = ''
      copyEl.style.pointerEvents = ''
    }
    if (metaEl) metaEl.style.opacity = ''
    textures.forEach((texture) => texture.dispose())
    disposeTree(scene)
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }

  try {
    dash.draw(0)
    phone.draw(0)
    bot.draw(0)
    draw()
    onFirstFrame()
  } catch {
    release()
    return () => {}
  }

  const loop = () => {
    if (stopped || !active) return
    raf = requestAnimationFrame(loop)
    draw()
  }
  const syncLoop = (show: boolean) => {
    if (stopped) return
    if (!show) {
      active = false
      cancelAnimationFrame(raf)
      return
    }
    if (!active) {
      active = true
      raf = requestAnimationFrame(loop)
    }
  }
  onVisibility = () => syncLoop(document.visibilityState === 'visible')
  document.addEventListener('visibilitychange', onVisibility)
  intersection = new IntersectionObserver((entries) => syncLoop(entries.some((entry) => entry.isIntersecting)))
  intersection.observe(host)
  raf = requestAnimationFrame(loop)

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (stopped) return
      dash.draw(clock.getElapsedTime())
      phone.draw(clock.getElapsedTime())
      bot.draw(clock.getElapsedTime())
    })
  }

  return release
}

export function GridField({ onReady = () => undefined }: { onReady?: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const readyRef = useRef(onReady)
  const [live, setLive] = useState(false)

  useEffect(() => {
    readyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    const node = host.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      readyRef.current()
      return
    }

    let cancelled = false
    let cleanup = () => {}
    void import('three')
      .then((THREE) => {
        if (cancelled || !host.current) return
        try {
          cleanup = mount(THREE, host.current, () => {
            if (cancelled) return
            setLive(true)
            readyRef.current()
          })
        } catch {
          readyRef.current()
        }
      })
      .catch(() => {
        if (!cancelled) readyRef.current()
      })

    return () => {
      cancelled = true
      cleanup()
    }
  }, [])

  return (
    <div className={live ? 'gridfield is-live' : 'gridfield'} ref={host} aria-hidden="true">
      <svg className="device-drawing" viewBox="0 0 640 480" fill="none">
        <g stroke="#2A4F40" strokeWidth="1">
          {Array.from({ length: 9 }, (_, index) => (
            <line key={`v${index}`} x1={40 + index * 70} y1="40" x2={40 + index * 70} y2="440" />
          ))}
          {Array.from({ length: 7 }, (_, index) => (
            <line key={`h${index}`} x1="40" y1={40 + index * 66} x2="600" y2={40 + index * 66} />
          ))}
        </g>
        <rect x="78" y="78" width="300" height="188" fill="#0E1311" stroke="#CDE66F" />
        <rect x="96" y="98" width="70" height="8" fill="#CDE66F" />
        <rect x="96" y="118" width="120" height="6" fill="#8FA29A" />
        {Array.from({ length: 5 }, (_, index) => (
          <rect key={`bar${index}`} x={96 + index * 28} y={230 - index * 12} width="16" height={18 + index * 12} fill={index === 4 ? '#CDE66F' : '#35574A'} />
        ))}
        <rect x="410" y="70" width="92" height="176" rx="12" fill="#0E1311" stroke="#CDE66F" />
        <rect x="434" y="92" width="44" height="8" fill="#CDE66F" />
        <rect x="428" y="118" width="56" height="56" rx="28" fill="none" stroke="#CDE66F" />
        <rect x="120" y="300" width="250" height="96" fill="#16201C" stroke="#2C3F37" />
        <circle cx="146" cy="326" r="8" fill="#CDE66F" />
        <rect x="164" y="320" width="90" height="8" fill="#E8EFE9" />
        <rect x="146" y="348" width="150" height="22" fill="#2C3F37" />
      </svg>
      <p className="module-tag" data-k="site">
        <i />
        Websites
      </p>
      <p className="module-tag" data-k="phone">
        <i />
        Mobile apps
      </p>
      <p className="module-tag" data-k="bot">
        <i />
        Telegram bots
      </p>
    </div>
  )
}
