/** Waits for a change to be saved, shows any error, then reloads the week. */
export type Save = (change: Promise<void>) => Promise<void>;
