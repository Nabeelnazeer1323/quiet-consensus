/** Wall clock adapter so native builds and tests can replace it. */
export const clock = { now: (): number => Date.now() };
