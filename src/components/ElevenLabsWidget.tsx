import Script from 'next/script'

const AGENT_ID = 'agent_6501maa4f4c8e5trbbqt5qtmc3ag'
const WIDGET_SCRIPT_SRC = 'https://unpkg.com/@elevenlabs/convai-widget-embed'

/**
 * Site-wide support chat. Mounted once from `_app`, which stays in place across
 * client-side route changes, so the custom element and embed script are not
 * recreated on navigation. `next/script` also loads the embed only once.
 */
export default function ElevenLabsWidget() {
  return (
    <>
      <elevenlabs-convai agent-id={AGENT_ID} className="elevenlabs-widget" />
      <Script id="elevenlabs-convai-widget" src={WIDGET_SCRIPT_SRC} strategy="afterInteractive" />
    </>
  )
}
