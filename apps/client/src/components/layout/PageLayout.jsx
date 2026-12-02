import ChatBot from '@/components/chatbot/ChatBot'
import { cn } from '@/lib/utils'
import Navigation from './Navigation'

function PageLayout({
  children,
  fullHeight = false,
  mainClassName = '',
  overlay = null,
}) {
  return (
    <div
      className={
        fullHeight
          ? 'flex min-h-screen flex-col lg:h-dvh lg:overflow-hidden'
          : 'flex min-h-screen flex-col'
      }
    >
      <Navigation />

      <main
        className={cn(
          'mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-2 sm:px-6 lg:px-8',
          fullHeight ? 'flex-1 min-h-0 pb-6' : 'pb-24',
          mainClassName,
        )}
      >
        {children}
      </main>

      {overlay}
      <ChatBot />
    </div>
  )
}

export default PageLayout
