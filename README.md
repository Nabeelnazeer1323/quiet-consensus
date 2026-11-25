# Quiet Consensus

Build the anonymous quantitative Q&A PWA step by step according to the attached Frontend Engineering & Product Specification and the Batch 1 Implementation Checklist & Plan.

Ideally we start off as a web application but down the line I hope we can move it into an Android and an iPhone app. Keep that in mind when you're building so we can reuse components or whatever that can be.
Even within that plan think about the ways that we could do it successively, focusing on one item at a time, so we don't try to one-shot this whole thing and create a lot of bugs. Also implement ways for each step to make sure that nothing is broken from before and that the functionality still works with what is written or is required.

Here is the login and anonymous identity detail:
### C. Silent Anonymous Identity, Passphrase Login & Session Persistence
Never ask for an email, phone number, user-chosen username, or traditional password anywhere in the app. Identity is handled silently on first load using an auto-generated handle and a 5-word secret passphrase that serves as the sole login credential.
#### 1. Silent Auto-Creation (Zero Login Wall)
* Instant Initialization: On first launch (if no active session exists), identityService.ts synchronously creates an anonymous session in the background so first paint and first tap have zero delay:
  * id: Standard UUID (crypto.randomUUID()).
  * handle: Clean, neutral auto-generated username (adjective-noun-nn, e.g., quiet-cedar-42, amber-harbor-19). Display this subtly in the Profile sheet and alongside context badges in Perspectives (quiet-cedar-42 • Voted: Yes • 20s • Tech) so readers can follow repeat replies in a thread without compromising anonymity.
  * passphrase: 5 random lowercase words joined by hyphens (e.g., velvet-harbor-citrus-lantern-echo), generated via crypto.getRandomValues() from a bundled curated wordlist (src/data/wordlist.ts — include at least 256 clean, unambiguous English words for the frontend MVP, structured to swap cleanly to the full EFF Large Wordlist in production).
* Local Account Vault (For Testing Flows): In this frontend-only phase, store an array of created mock profiles in localStorage indexed by a normalized SHA-256 hash of their passphrase (crypto.subtle.digest('SHA-256', ...)), plus a pointer to the activeSessionId. This lets you test logging out, auto-generating a new anonymous persona, and logging back into a previous account using only its 5-word passphrase.
#### 2. Passphrase-Only Login ("Restore Access" Flow)
* Single-Field Entry: In the Profile sheet, provide a clean 'Log in with Passphrase' modal containing a single text input ('Enter your 5-word passphrase') and a submit button.
* Forgiving Input Normalization: Normalize user input before hashing/lookup: trim whitespace, convert to lowercase, and collapse any sequence of spaces, commas, or hyphens into a single hyphen (so Velvet Harbor  citrus-lantern echo matches velvet-harbor-citrus-lantern-echo).
* Behavior: If the normalized hash matches a stored account, switch the active session instantaneously and hydrate that account's votes, demographics, and Life Mirror without a full page reload. If invalid, show a quiet inline error ('Passphrase not recognized. Check spelling and word order.').
* QR / Deep-Link Hook: Structure the Recovery Card QR payload as a clean URL fragment (e.g., #restore=velvet-harbor-citrus-lantern-echo — using # hash fragments rather than ? query params so the secret never leaks into server logs) and handle auto-prefill on load if present, then immediately scrub the hash from window.location via history.replaceState.
#### 3. Session Persistence & Strict Anti-Fingerprinting Rule
* DO NOT use browser or device fingerprinting for login or session recognition.
* Frontend MVP Persistence: Persist the active session in localStorage via identityService.ts.
* Phase 2 Backend Compatibility (Safari/Brave 7-Day Wipe): Keep all session reads/writes strictly encapsulated inside identityService.ts. Add a clear comment block marking where Phase 2 will replace localStorage session persistence with a first-party HttpOnly; Secure; SameSite=Lax cookie.
#### 4. One-Tap Password Manager Bridge (Face ID / iCloud Keychain / Chrome)
* Save Trigger: Inside the 'Save Your Passphrase' drawer/card, wrap the credentials in a semantic <form> containing <input type='text' name='username' autocomplete='username' value={profile.handle} readOnly /> and <input type='password' name='password' autocomplete='new-password' value={profile.passphrase} readOnly /> with a clean 'Save to Device Keychain' button (type='submit', intercepted with e.preventDefault()).
* Login Autofill: On the single-field passphrase login <form>, set autocomplete='current-password' on the passphrase input so users can restore access with one Face ID / Touch ID tap.
#### 5. Profile / Life Mirror Sheet UI
* Identity Header: auto-generated handle, 'Anonymous • No email' badge, 'Switch / Log In' link.
* Life Mirror Summary: total questions answered, 'Your Outliers' (minority votes), Social Radar.
* Passphrase & Recovery Card: tap-to-reveal 5-word passphrase + copy + save to keychain + Recovery Card preview with QR code (qrcode.react) + 'Download Recovery Card (PNG)' button (html-to-image).
* Preferences & Session Controls: Demographics (Age/Field), Theme Switcher (Calm Slate, Editorial Paper, Warm Organic), 'Start Fresh Session', and 'Clear All Local Data'.
#### 6. Required identityService.ts Interface
```ts
export interface AnonymousProfile {
  id: string;
  handle: string;
  createdAt: string;
  demographics?: {
    ageBracket?: string;
    field?: string;
  };
}
export interface IdentityService {
  getOrCreateSession(): Promise<{ profile: AnonymousProfile; passphrase: string; isNew: boolean }>;
  loginWithPassphrase(rawInput: string): Promise<{ profile: AnonymousProfile } | { error: string }>;
  createFreshSession(): Promise<{ profile: AnonymousProfile; passphrase: string }>;
  updateDemographics(demographics: AnonymousProfile['demographics']): Promise<AnonymousProfile>;
  normalizePassphrase(rawInput: string): string;
}
```

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6af128ca-b914-4f5e-972e-44877bab0e14).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
