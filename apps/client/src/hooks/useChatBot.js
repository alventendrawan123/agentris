import { useState } from 'react'
import { buildAssistantResponse } from '@/utils/chatDemo'

export function useChatBot() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])

  const toggleOpen = () => setIsOpen((prev) => !prev)
  const close = () => setIsOpen(false)

  const handleSend = (text) => {
    const baseId = Date.now()
    const assistantResponse = buildAssistantResponse(text)

    setMessages((prev) => [
      ...prev,
      { id: `user-${baseId}`, role: 'user', content: text },
      {
        id: `assistant-${baseId + 1}`,
        role: 'assistant',
        ...assistantResponse,
      },
    ])
    setInput('')
  }

  const handleConfirmDecision = (messageId, approved) => {
    const target = messages.find((msg) => msg.id === messageId)
    if (!target?.confirmation || target.confirmation.status !== 'pending') {
      return
    }

    const nextStatus = approved ? 'approved' : 'rejected'
    const followUpReply = approved
      ? target.confirmation.approvedReply
      : target.confirmation.rejectedReply

    setMessages((prev) => [
      ...prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              confirmation: {
                ...msg.confirmation,
                status: nextStatus,
              },
            }
          : msg,
      ),
      {
        id: `assistant-confirm-${Date.now()}`,
        role: 'assistant',
        content: followUpReply,
      },
    ])
  }

  return {
    isOpen,
    toggleOpen,
    close,
    input,
    setInput,
    messages,
    handleSend,
    handleConfirmDecision,
  }
}
