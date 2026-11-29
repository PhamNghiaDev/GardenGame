interface DocumentPip {
  requestWindow(options: { width: number; height: number }): Promise<Window>
}

function getPip() {
  return (window as Window & { documentPictureInPicture?: DocumentPip })
    .documentPictureInPicture
}

export function isCompactWindowAvailable() {
  return typeof window !== 'undefined' && !!getPip()
}

export async function openCompactWindow(): Promise<Window | null> {
  const api = getPip()
  if (!api) return null
  const widget = await api.requestWindow({ width: 400, height: 300 })
  try {
    const target = widget.document
    target.title = 'Balcony Garden'
    target.documentElement.lang = document.documentElement.lang
    const base = target.createElement('base')
    base.href = document.baseURI
    target.head.append(base)
    for (const style of document.querySelectorAll(
      'style, link[rel="stylesheet"]',
    )) {
      target.head.append(style.cloneNode(true))
    }
    return widget
  } catch (error) {
    widget.close()
    throw error
  }
}
