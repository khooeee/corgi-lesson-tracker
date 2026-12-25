/** The full web address for what was typed or pasted, or null when it isn't one. `https://` may be left out. */
export function webAddress(text: string): string | null {
  const typed = text.trim();
  const url = URL.parse(/^[a-z][a-z\d+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`);
  if (!url || !['http:', 'https:'].includes(url.protocol)) return null;
  // Only a site has a dot, so a plain word is not an address. An email address has a user name.
  return url.hostname.includes('.') && !url.username ? url.href : null;
}
