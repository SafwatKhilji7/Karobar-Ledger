'use client';
export default function Print({ label = 'Statement print' }) { return <button type="button" onClick={() => window.print()}>{label}</button>; }
