import React from 'react';
import { Link } from 'react-router-dom';

const INCLUDED = [
  'PDF and CSV statements',
  'Spending grouped into categories',
  'Repeated charge and refund checks',
  'Suggestions based on your transactions',
];

export default function Pricing() {
  return (
    <div className="py-24 px-6 max-w-6xl mx-auto text-center">
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 tracking-tight break-words">ClearSpend is free</h1>
      <p className="text-xl text-slate-500 mb-16">No sign-up and no paid plans.</p>

      <div className="bg-white p-8 rounded-3xl border border-emerald-50 text-left shadow-sm max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-6">Free</h2>
        <div className="text-5xl font-bold mb-8">$0</div>
        <ul className="space-y-4 mb-8 text-slate-600">
          {INCLUDED.map((item) => (
            <li key={item} className="flex items-center gap-2">✓ {item}</li>
          ))}
        </ul>
        <p className="text-sm text-slate-500 mb-8">Best for a statement of about one month. Longer ones may need splitting, and you may be asked to wait a minute between uploads.</p>
        <Link to="/" className="block text-center w-full bg-accent text-brand font-bold py-3 rounded-full hover:bg-[#c3e83b] transition-colors">Analyze a Statement</Link>
      </div>
    </div>
  );
}
