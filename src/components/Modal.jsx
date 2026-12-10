import { useEffect } from 'react'
import { Button } from './ui'

export default function Modal({ title, onClose, children, role = 'dialog' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-pine-900/45 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role={role}
        aria-modal="true"
        aria-label={title}
        className="max-h-[calc(100dvh-32px)] w-full max-w-[460px] overflow-auto rounded-[20px] bg-white p-[22px] shadow-[0_20px_60px_rgba(0,0,0,0.3)]"
      >
        <h2 className="mb-3.5 text-xl font-extrabold">{title}</h2>
        {children}
      </div>
    </div>
  )
}

export function DialogActions({ children }) {
  return <div className="flex justify-end gap-2.5">{children}</div>
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel} role="alertdialog">
      <p className="mb-4 text-muted">{message}</p>
      <DialogActions>
        <Button variant="ghost" onClick={onCancel} autoFocus>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Modal>
  )
}
