import { MessageCircle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function ChatToggleButton({
  isOpen = false,
  onClick,
  label = 'Tanya Agentris',
  controlsId,
  className = '',
}) {
  return (
    <div className={cn('group relative flex items-center', className)}>
      {!isOpen && label && (
        <span
          aria-hidden="true"
          className="pointer-events-none mr-3 hidden translate-x-1 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-foreground opacity-0 shadow-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-flex"
        >
          {label}
        </span>
      )}

      <Button
        type="button"
        size="icon-lg"
        onClick={onClick}
        aria-expanded={isOpen}
        aria-controls={controlsId}
        aria-label={isOpen ? 'Tutup jendela chatbot' : 'Buka jendela chatbot'}
        className="relative size-14 rounded-full bg-[oklch(54.6%_0.245_262.881)] text-white shadow-lg shadow-[oklch(54.6%_0.245_262.881)]/30 transition-all duration-200 hover:scale-105 hover:bg-[oklch(48%_0.245_262.881)] active:scale-95 cursor-pointer"
      >
        <MessageCircle
          className={cn(
            'size-6 transition-all duration-200',
            isOpen ? 'scale-0 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100',
          )}
        />
        <X
          className={cn(
            'absolute size-6 transition-all duration-200',
            isOpen ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0',
          )}
        />
      </Button>
    </div>
  )
}

export default ChatToggleButton
