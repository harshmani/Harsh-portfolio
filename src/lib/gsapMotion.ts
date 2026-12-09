import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

let registered = false

export function registerGsapMotion(): void {
  if (registered) return
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)
  registered = true
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
