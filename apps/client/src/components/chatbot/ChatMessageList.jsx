import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import BubbleChat from './BubbleChat'
import ChatConfirmation from './ChatConfirmation'

function ChatMessageList({ messages = [], onConfirmDecision }) {
  return (
    <MessageScrollerProvider autoScroll>
      <MessageScroller>
        <MessageScrollerViewport>
          <MessageScrollerContent className="gap-3.5 p-4">
            {messages.map((msg) => (
              <MessageScrollerItem
                key={msg.id}
                messageId={msg.id}
                scrollAnchor={msg.role === 'user'}
              >
                <BubbleChat content={msg.content} role={msg.role}>
                  {msg.confirmation && (
                    <ChatConfirmation
                      title={msg.confirmation.title}
                      description={msg.confirmation.description}
                      summary={msg.confirmation.summary}
                      status={msg.confirmation.status}
                      onApprove={() => onConfirmDecision?.(msg.id, true)}
                      onReject={() => onConfirmDecision?.(msg.id, false)}
                    />
                  )}
                </BubbleChat>
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

export default ChatMessageList
