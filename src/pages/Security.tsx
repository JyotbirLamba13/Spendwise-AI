import React from 'react';
import { Shield, Lock, EyeOff } from 'lucide-react';

export default function Security() {
  return (
    <div className="py-24 px-6 max-w-4xl mx-auto">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Security & Privacy</h1>
        <p className="text-xl text-slate-500">What happens to your statement when you upload it.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="bg-white p-6 rounded-2xl border border-emerald-50 shadow-sm text-center">
          <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-brand mx-auto mb-4">
            <EyeOff size={24} />
          </div>
          <h3 className="text-xl font-bold mb-2">No Saved Statements</h3>
          <p className="text-slate-500 text-sm leading-relaxed">ClearSpend doesn't save your statement and has no database. The text is held in memory only while your report is being created.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-emerald-50 shadow-sm text-center">
          <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-brand mx-auto mb-4">
            <Lock size={24} />
          </div>
          <h3 className="text-xl font-bold mb-2">Client-Side Decryption</h3>
          <p className="text-slate-500 text-sm leading-relaxed">PDF decryption happens entirely in your browser. Your password and your raw file never leave your device — only the extracted text is sent, over TLS.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-emerald-50 shadow-sm text-center">
          <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-brand mx-auto mb-4">
            <Shield size={24} />
          </div>
          <h3 className="text-xl font-bold mb-2">Sent to an AI Provider</h3>
          <p className="text-slate-500 text-sm leading-relaxed">The text of your statement is analyzed by Groq, an outside AI provider. It can include names and account details. Groq says it doesn't retain this data by default.</p>
        </div>
      </div>
    </div>
  );
}
