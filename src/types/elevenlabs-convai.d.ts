import type { DetailedHTMLProps, HTMLAttributes } from 'react'

type ElevenLabsConvaiProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  'agent-id'?: string
  'signed-url'?: string
  'server-location'?: string
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'elevenlabs-convai': ElevenLabsConvaiProps
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'elevenlabs-convai': ElevenLabsConvaiProps
    }
  }
}

export {}
