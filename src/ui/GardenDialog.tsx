import { useTranslation } from './i18n'
import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { ExitIcon } from '../art/GardenIcons'

interface GardenDialogProps {
  title: string
  onClose: () => void
  headerExtra?: ReactNode
  titleIcon?: ReactNode
  children: ReactNode
  className?: string
  descriptionId?: string
}

export function GardenDialog({
  title,
  onClose,
  children,
  className = '',
  headerExtra,
  titleIcon,
  descriptionId,
}: GardenDialogProps) {
  const t = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={`garden-dialog ${className}`}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="garden-dialog-body">
        <header className="garden-dialog-header">
          <h2 id={titleId}>
            {titleIcon}
            {title}
          </h2>
          {headerExtra}
          <button
            className="dialog-close"
            type="button"
            aria-label={t('Đóng')}
            onClick={onClose}
          >
            <ExitIcon />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
