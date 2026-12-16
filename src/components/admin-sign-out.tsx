"use client";

import { signOut } from "next-auth/react";

export function AdminSignOut() {
  return <button className="admin-sign-out" type="button" onClick={() => void signOut({ callbackUrl: "/admin" })}>Sign out</button>;
}
