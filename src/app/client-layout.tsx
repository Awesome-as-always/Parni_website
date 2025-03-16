'use client'

import { Providers } from './providers'
import MobileNavWrapper from '@/components/MobileNavWrapper'
import '@fontsource/inter'
import { useEffect } from 'react'
import { initCardEffects } from './card-effects'

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Initialize card effects when the component mounts
  useEffect(() => {
    initCardEffects();
  }, []);
  
  return (
    <Providers>
      <MobileNavWrapper>
        {children}
      </MobileNavWrapper>
    </Providers>
  )
} 