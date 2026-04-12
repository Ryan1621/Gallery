import { createSignal, onCleanup, onMount, type Accessor, type JSX } from 'solid-js'

export default function CustomCursor(props: {
  children?: JSX.Element
  active: Accessor<boolean>
  cursorText: Accessor<string>
}): JSX.Element {
  // types
  interface XY {
    x: number
    y: number
  }

  // variables
  let controller: AbortController | undefined
  let idleTimer: ReturnType<typeof setTimeout> | undefined
  const idleDelayMs = 1500

  // states
  const [xy, setXy] = createSignal<XY>({ x: 0, y: 0 })
  const [isIdle, setIsIdle] = createSignal(true)

  // helper functions
  const resetIdleTimer: () => void = () => {
    setIsIdle(false)
    if (idleTimer !== undefined) clearTimeout(idleTimer)
    idleTimer = setTimeout(() => {
      setIsIdle(true)
    }, idleDelayMs)
  }

  const onMouse: (e: MouseEvent) => void = (e) => {
    const { clientX, clientY } = e
    setXy({ x: clientX, y: clientY })
    resetIdleTimer()
  }

  // effects
  onMount(() => {
    controller = new AbortController()
    const abortSignal = controller.signal
    window.addEventListener('mousemove', onMouse, {
      passive: true,
      signal: abortSignal
    })
    window.addEventListener(
      'mouseleave',
      () => {
        setIsIdle(true)
      },
      { passive: true, signal: abortSignal }
    )
  })

  onCleanup(() => {
    controller?.abort()
    if (idleTimer !== undefined) clearTimeout(idleTimer)
  })

  return (
    <>
      <div
        class="cursor"
        classList={{
          active:
            props.active() && !isIdle() && props.cursorText().trim().length > 0
        }}
        style={{ transform: `translate3d(${xy().x}px, ${xy().y}px, 0)` }}
      >
        <div class="cursorInner">{props.cursorText()}</div>
      </div>
    </>
  )
}
