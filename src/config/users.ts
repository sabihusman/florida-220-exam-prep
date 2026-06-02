// Two-user access gate for the Florida 2-20 prep app.
//
// SECURITY NOTE: This is a client-side "keep strangers out" gate, not strong
// security. The app is a static site, so a determined person could bypass it.
// Passwords are stored ONLY as SHA-256 hashes here (never plaintext), so your
// real passwords do not live in the repo or the shipped bundle in readable form.
//
// To set or change a password:
//   1. Run:  node scripts/hash-password.mjs "your-new-password"
//   2. Paste the printed hash into the matching passwordHash below.
//
// The placeholder hashes below are both the hash of the word "changeme".
// Replace them before deploying.

export interface AppUser {
  username: string;
  passwordHash: string; // SHA-256 hex of the password
}

const CHANGEME_HASH = "057ba03d6c44104863dc7361fe4578965d1887360f90a0895882e58a6248fc86";

export const USERS: AppUser[] = [
  { username: "admin", passwordHash: "9ddaddd66a40c97b238b58500be98528e002b4a5c151c24e5dbecc86f25344d4" },
  { username: "Austin", passwordHash: "4cf454d8b7ffe88b552eba60977c600d76fdbecadd6d88198dde5caebd2c089a" }
];

