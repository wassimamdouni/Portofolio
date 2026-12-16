/** Shown while a dashboard page loads (it checks the admin, then reads data). */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="admin-skel mb-2 h-8 w-56" />
      <div className="admin-skel mb-6 h-4 w-80 max-w-full" />
      <div className="admin-grid admin-grid-4 mb-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="admin-skel h-24" />
        ))}
      </div>
      <div className="admin-skel h-72" />
    </div>
  );
}
