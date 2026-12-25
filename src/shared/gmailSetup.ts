/** What the email window needs to know before it can compose in Gmail. */
export interface GmailSetup {
  /** Who the email goes to, as last typed. Commas separate several addresses. */
  to: string;
  /** Why composing isn't possible, or null when it is. */
  problem: string | null;
}
