const commercialNumber = '5531988969661'

export function buildWhatsAppHref(message: string) {
  return `https://wa.me/${commercialNumber}?${new URLSearchParams({ text: message })}`
}

export const projectWhatsAppHref = buildWhatsAppHref('Olá! Quero conversar sobre um projeto com a Riegos Dev.')
