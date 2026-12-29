/** Opens WhatsApp with a message ready to send; the visitor chooses to whom. */
export function whatsappShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
