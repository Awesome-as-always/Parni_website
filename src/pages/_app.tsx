import type { AppProps } from 'next/app'
import { useToast } from '../hooks/useToast'

export default function App({ Component, pageProps }: AppProps) {
  const { ToastComponent } = useToast()
  
  return (
    <>
      <Component {...pageProps} />
      <ToastComponent />
    </>
  )
} 