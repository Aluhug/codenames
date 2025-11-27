import './globals.css'

export const metadata = {
  title: 'CodeNames - Игра в слова',
  description: 'Онлайн версия игры CodeNames с мультиплеером',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body className="bg-gradient-to-br from-beige-light to-beige-dark min-h-screen">
        {children}
      </body>
    </html>
  )
}
