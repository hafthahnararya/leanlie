import Mascot from './Mascot'

export default function EmptyState({ title, children, action }) {
  return (
    <div className="grid justify-items-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-line px-4 py-7 text-center">
      <Mascot size={52} />
      <b className="text-base font-extrabold">{title}</b>
      {children && <p className="mb-1.5 max-w-xs text-sm text-muted">{children}</p>}
      {action}
    </div>
  )
}
