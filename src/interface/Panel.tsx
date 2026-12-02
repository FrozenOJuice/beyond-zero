import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icons'
export function Panel({
  title,
  pageId,
  onClose,
  children,
}: {
  pageId?: string | undefined
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    const dialog = ref.current!
    dialog.scrollTop = 0
    dialog
      .querySelector<HTMLElement>('#panel-title')
      ?.focus({ preventScroll: true })
  }, [pageId])
  return (
    <dialog
      ref={ref}
      aria-labelledby="panel-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="panel-body">
        <div className="panel-heading">
          <h2 id="panel-title" tabIndex={-1}>
            {title}
          </h2>
          <button
            className="round-button"
            aria-label="Close panel"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}
