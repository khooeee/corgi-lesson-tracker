/** Copies what is inside an element with its formatting, and as plain text for anything that can't take that. */
export async function copyFormatted(element: HTMLElement): Promise<void> {
  await navigator.clipboard.write([
    new ClipboardItem({
      'text/html': new Blob([element.innerHTML], { type: 'text/html' }),
      'text/plain': new Blob([element.innerText], { type: 'text/plain' }),
    }),
  ]);
}
