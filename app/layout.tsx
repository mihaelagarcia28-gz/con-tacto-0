import type { Metadata, Viewport } from 'next'
import { Fraunces, Nunito } from 'next/font/google'
import './globals.css'

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap' })
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Con tacto 0', template: '%s · Con tacto 0' },
  description: 'Un lugar tranquilo para sostener el contacto cero después de una ruptura.',
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#070b1a',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-vela focus:px-4 focus:py-2 focus:text-noche-950"
        >
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  )
}
