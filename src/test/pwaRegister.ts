/** No service worker registration in jsdom; lifecycle tests mock this module. */
export function registerSW() { return async (_reloadPage?: boolean): Promise<void> => {}; }