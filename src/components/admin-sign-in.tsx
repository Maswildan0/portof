"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
export function AdminSignIn() {
  return (
    <main className="admin-gate">
      <div className="admin-gate-card">
        <Link className="brand" href="/">wildan<span>.</span></Link>
        <span className="mono">PRIVATE / ADMIN</span>
        <h1>Content, with proof.</h1>
        <p>The dashboard is private. Sign in with the configured administrator account to manage the public portfolio.</p>
        <button className="button button-primary" onClick={() => signIn("github", { callbackUrl: "/admin" })}>Continue with GitHub <span>↗</span></button>
        <Link className="admin-gate-back" href="/">Return to public site</Link>
      </div>
    </main>
  );
}
