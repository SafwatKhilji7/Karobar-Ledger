'use client';
export default function Error({ reset }) { return <div className="card"><p>Something went wrong. Check that the database is running.</p><button onClick={reset}>Try again</button></div>; }
