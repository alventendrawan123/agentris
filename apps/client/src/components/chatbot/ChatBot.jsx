import { useId } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useChatBot } from '@/hooks/useChatBot'
import { CHAT_SUGGESTIONS } from '@/utils/constants'
import ChatInput from './ChatInput'
import ChatMessageList from './ChatMessageList'
import ChatSuggestions from './ChatSuggestions'
import ChatToggleButton from './ChatToggleButton'
import ChatWindow from './ChatWindow'

function ChatBot() {
  const windowId = useId()
  const {
    isOpen,
    toggleOpen,
    close,
    input,
    setInput,
    messages,
    isSending,
    handleSend,
    handleConfirmDecision,
  } = useChatBot()

  return (
    <div className="fixed right-6 bottom-6 z-40 flex flex-col items-end gap-3 sm:right-8 sm:bottom-8 lg:right-10 lg:bottom-8">
      {isOpen && (
        <ChatWindow
          id={windowId}
          className="h-[720px] max-h-[calc(100dvh-7rem)] w-[calc(100vw-3rem)] shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-200 sm:w-[500px] lg:w-[560px]"
          headerAction={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={close}
              aria-label="Tutup jendela chatbot"
              className="rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </Button>
          }
          footer={
            <div className="flex w-full min-w-0 flex-col gap-2.5">
              <ChatSuggestions items={CHAT_SUGGESTIONS} onSelect={handleSend} />
              <ChatInput
                value={input}
                onChange={setInput}
                onSend={handleSend}
                disabled={isSending}
              />
            </div>
          }
        >
          <ChatMessageList
            messages={messages}
            onConfirmDecision={handleConfirmDecision}
          />
        </ChatWindow>
      )}

      <ChatToggleButton
        isOpen={isOpen}
        onClick={toggleOpen}
        controlsId={windowId}
      />
    </div>
  )
}

export default ChatBot
