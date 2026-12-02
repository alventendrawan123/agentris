import ChatBot from '@/components/chatbot/ChatBot';
import Navigation from './Navigation';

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
          : 'min-h-screen'
      }
    >
      <Navigation />

      <main
        className={
          fullHeight
            ? `mx-auto flex w-full max-w-7xl flex-1 min-h-0 flex-col px-4 pt-2 pb-6 sm:px-6 lg:px-8 ${mainClassName}`.trim()
            : `mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 ${mainClassName}`.trim()
        }
      >
        {children}
      </main>

      {overlay}
      <ChatBot />
    </div>
  )
}

export default PageLayout
