/** Waits for a change to be saved, shows any error, then reloads the week. Answers whether it was saved. */
export type Save = (change: Promise<void>) => Promise<boolean>;
