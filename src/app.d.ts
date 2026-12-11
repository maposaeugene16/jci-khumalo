import type { DatabaseSync } from 'node:sqlite';
import type { PublicUser } from '$lib/server/auth';

declare global {
  namespace App {
    interface Locals {
      db: DatabaseSync;
      user: PublicUser | null;
    }
  }
}

export {};
