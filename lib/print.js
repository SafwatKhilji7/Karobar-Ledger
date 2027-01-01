'use client';
import Icon from './icons';
export default function Print({ label = 'Statement print' }) { return <button type="button" className="btn-ghost" onClick={() => window.print()}><Icon name="print" size={17} />{label}</button>; }
