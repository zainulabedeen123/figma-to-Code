import './globals.css'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Figma to React AI Converter',
  description: 'Convert your Figma designs to production-ready React components using AI',
  keywords: 'figma, react, ai, converter, design, code, components',
  authors: [{ name: 'Figma to React AI' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1A1A1A',
              color: '#E5E5E5',
              border: '1px solid #2A2A2A',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#1A1A1A',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#1A1A1A',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
