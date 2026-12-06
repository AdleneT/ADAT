'use client'
// Grain animé en shader WebGL2 (pas un PNG). Basse résolution, 24 images par seconde, figé en mouvement réduit.
import { useEffect, useRef } from 'react'
import { useOS } from '@/store/os'

const VERT = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const FRAG = `#version 300 es
precision mediump float;uniform float t;uniform vec2 r;out vec4 o;
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
void main(){vec2 uv=gl_FragCoord.xy/r;float n=h(uv*r+fract(t)*vec2(97.,57.));o=vec4(vec3(n),1.);}`

export function Grain() {
  const ref = useRef<HTMLCanvasElement>(null)
  const quality = useOS((s) => s.quality)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
    if (!gl) {
      cv.style.display = 'none'
      return
    }
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const pr = gl.createProgram()!
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(pr)
    gl.useProgram(pr)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uT = gl.getUniformLocation(pr, 't')
    const uR = gl.getUniformLocation(pr, 'r')
    const scale = quality === 'high' ? 0.5 : 0.33
    const size = () => {
      cv.width = Math.ceil(window.innerWidth * scale)
      cv.height = Math.ceil(window.innerHeight * scale)
      gl.viewport(0, 0, cv.width, cv.height)
      gl.uniform2f(uR, cv.width, cv.height)
    }
    size()
    window.addEventListener('resize', size)
    let raf = 0
    let last = 0
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (now - last < 1000 / 24) return
      last = now
      gl.uniform1f(uT, now / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (quality === 'static') {
      gl.uniform1f(uT, 0.37)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    } else raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [quality])

  return <canvas ref={ref} className="grain" aria-hidden="true" />
}
