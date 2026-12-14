import Link from "next/link";

export function AdminConfigNotice({ missing }: { missing: string[] }) {
  return (
    <main className="admin-gate">
      <div className="admin-gate-card admin-config-card">
        <Link className="brand" href="/">wildan<span>.</span></Link>
        <span className="mono">PRIVATE / ADMIN / SETUP REQUIRED</span>
        <h1>Admin access needs configuration.</h1>
        <p>The public portfolio is available, but the private dashboard is not enabled until the required server environment variables are added.</p>
        <div className="admin-missing-list"><strong>Missing variables</strong>{missing.map((variable) => <code key={variable}>{variable}</code>)}</div>
        <p className="admin-config-hint">Copy <code>.env.example</code> to <code>.env.local</code>, fill in the values, run the database migration, then restart the development server.</p>
        <Link className="admin-gate-back" href="/">Return to public site</Link>
      </div>
    </main>
  );
}
