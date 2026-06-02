#!/usr/bin/env node
// Generate a SHA-256 hash for an app login password.
//
// Usage:
//   node scripts/hash-password.mjs "your-password-here"
//
// Copy the printed hash into src/config/users.ts as the user's passwordHash.
// The plaintext password is never stored anywhere.

import { createHash } from "node:crypto";

const password = process.argv[2];

if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "your-password-here"');
  process.exit(1);
}

const hash = createHash("sha256").update(password, "utf8").digest("hex");
console.log(hash);
