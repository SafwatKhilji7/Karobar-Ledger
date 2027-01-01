'use client';
import Icon from '@/lib/icons';
export default function Error({ reset }) { return <div className="auth-page"><div className="card error-card"><span className="form-icon danger"><Icon name="alert" size={20} /></span><div><h2>Something went wrong</h2><p>Database connection check karein ya dobara koshish karein.</p><button onClick={reset}>Try again</button></div></div></div>; }
