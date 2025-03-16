// src/app/client-layout.tsx
'use client'

import { Providers } from './providers'
import MobileNavWrapper from '@/components/MobileNavWrapper'
import '@fontsource/inter'

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  console.log('ClientLayout rendering');
  
  return (
    <Providers>
      <MobileNavWrapper>
        {children}
      </MobileNavWrapper>
    </Providers>
  )
}