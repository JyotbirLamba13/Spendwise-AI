import React from 'react';

export default function Terms() {
  return (
    <div className="py-24 px-6 max-w-3xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 tracking-tight">Terms of Service & Privacy Policy</h1>
      
      <div className="prose prose-emerald lg:prose-lg text-slate-600">
         <h3>1. Data Processing</h3>
         <p>ClearSpend does not store or sell the statements you upload. Files are opened in your browser. The extracted text, which can include names and account details, is sent through our server to Groq, an outside AI provider, to create your report. Groq handles that text under its own terms.</p>
         
         <h3>2. Usage Limits</h3>
         <p>The free tier of the Analyzer tool is provided "as is" and is subject to rate limiting and fair use policies to keep it available for everyone.</p>
         
         <h3>3. AI Accuracy</h3>
         <p>ClearSpend uses a general-purpose AI model, which can make mistakes. All AI-generated insights, categorizations, and savings recommendations should be reviewed by a qualified financial professional before taking action. ClearSpend is a tooling layer, not a replacement for legal or financial advising.</p>
         
         <h3>4. Contact</h3>
         <p>For questions about these terms, please contact us at jyotbirl13@gmail.com.</p>
      </div>
    </div>
  );
}
