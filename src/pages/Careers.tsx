import React from 'react';
import { Download, Building2, GraduationCap, Trophy, ChevronRight, Mail, Linkedin, Globe } from 'lucide-react';

// Profile details come from https://jyotbirlamba.com
const EXPERIENCE = [
  {
    company: 'Kotak Neo',
    context: 'Trading platform of Kotak Securities',
    location: 'Mumbai, India',
    title: 'Product Manager',
    period: 'Aug 2023 to Jun 2026',
    points: [
      { label: 'Margin Trading', text: 'Partnered with 35 people across 8+ teams to grow the existing Margin Trading vertical to 13% market share in 12 months, with interest income up 150%' },
      { label: 'Onboarding and Trading', text: 'Led ~25 people rebuilding the trading and onboarding flows using complaint data, usage patterns and completion times, cutting activation time by 98% for 30K+ users' },
      { label: 'Recognition', text: 'Named Product Champion for FY 2025/26 H1, one of two awardees from a 60 person product team' },
    ],
  },
  {
    company: 'DatingAI.pro',
    context: 'Bootstrapped AI dating coach',
    location: 'Bengaluru, India',
    title: 'Founding Team, Product & Strategy',
    period: 'Aug 2022 to Dec 2023',
    points: [
      { label: '0 to 1', text: 'Built the core product offering, onboarding and pricing by reading early user prompts, AI responses and usage patterns; the product reached 700K+ users' },
      { label: 'Retention', text: 'Doubled week 1 paid retention through pricing iteration, with month 1 retention near 25% against a ~10% category average' },
      { label: 'Product Design', text: 'Designed practice based dating simulations from patterns in ~50K conversations' },
    ],
  },
  {
    company: 'myDukaan.io',
    context: 'Global e-commerce platform',
    location: 'Bengaluru, India',
    title: 'Product Associate',
    period: 'Feb 2022 to Aug 2023',
    points: [
      { label: 'Global Expansion', text: 'Ran the user research and led expansion to 110+ countries in 60 days with ~80 people across design, QA, engineering and business, including an AppSumo launch ranked #1 product of the week' },
      { label: 'Payments', text: 'Built cross border payments infrastructure around merchant pain points' },
      { label: 'Migration', text: 'Led end to end migration for 8 consumer brands valued at ~$630M' },
    ],
  },
  {
    company: 'TresVista',
    context: 'Financial services firm',
    location: 'Mumbai, India',
    title: 'Financial Analyst',
    period: 'Nov 2020 to Jan 2022',
    points: [
      { label: 'Credit', text: 'Analyst to the credit team of one of the world’s largest sovereign wealth funds, tracking portfolio metrics and loan underwriting across a $5Bn book' },
      { label: 'Deals', text: 'Led analysis for a 5 person deal team behind a ~$150M healthcare acquisition' },
    ],
  },
];

const EDUCATION = [
  {
    school: 'Simon Business School, University of Rochester',
    degree: 'MBA candidate, STEM designated',
    period: 'May 2028',
  },
  {
    school: 'Sri Guru Gobind Singh College, Delhi University',
    degree: 'Bachelor of Management Studies',
    note: 'Star of College (2018), Achiever of the Year (2020)',
  },
];

const DISTINCTIONS = [
  { label: 'Side Projects', text: 'Market Ticker, a floating live price ticker on the Chrome Web Store, and Ghadicode, an index of India’s independent watchmakers.' },
  { label: 'Talks & Workshops', text: 'Flowercity AI (Rochester, NY), IIT Hyderabad, SDA Bocconi Asia Center and IIT Bombay.' },
  { label: 'Community', text: 'City chapter lead at The Product Folks, a 200K+ volunteer driven product community. Co-founded Untangle, an affordable mental health initiative that facilitated 1,000+ hours of therapy across 15 states.' },
];

export default function Careers() {
  return (
    <div className="py-24 px-6 max-w-4xl mx-auto">
      <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
         <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2">Careers <span className="text-slate-300">/</span> About Me</h1>
            <p className="text-slate-500 text-lg">Actually, ClearSpend is currently a one-man army. Let's build together.</p>
         </div>
         <button
            onClick={() => window.print()}
            className="bg-brand text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg shadow-emerald-900/10 hover:bg-emerald-900 transition-colors">
            <Download size={18} />
            Download PDF
         </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-emerald-50 shadow-2xl p-8 md:p-12 text-slate-800">
        <div className="border-b-4 border-brand pb-8 mb-8 text-center space-y-4">
           <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight uppercase break-words">Jyotbir Lamba</h2>
           <p className="text-slate-500">Product manager and founder with 5+ years in fintech, ecommerce and consumer AI.</p>
           <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-slate-600 font-medium">
             <a href="mailto:jyotbirl13@gmail.com" className="flex items-center gap-2 hover:text-brand break-all"><Mail size={16} className="shrink-0" /> jyotbirl13@gmail.com</a>
             <span className="hidden sm:inline">|</span>
             <a href="https://linkedin.com/in/jyotbirlamba" className="flex items-center gap-2 hover:text-brand break-all"><Linkedin size={16} className="shrink-0" /> in/jyotbirlamba</a>
             <span className="hidden sm:inline">|</span>
             <a href="https://jyotbirlamba.com" className="flex items-center gap-2 hover:text-brand break-all"><Globe size={16} className="shrink-0" /> jyotbirlamba.com</a>
           </div>
        </div>

        {/* Education */}
        <section className="mb-12">
           <div className="flex items-center gap-3 border-b-2 border-slate-100 pb-2 mb-6">
              <GraduationCap className="text-brand" size={24} />
              <h3 className="text-xl font-bold tracking-widest uppercase text-slate-800">Education</h3>
           </div>
           <div className="space-y-8">
             {EDUCATION.map((e) => (
               <div key={e.school}>
                 <h4 className="text-lg font-bold mb-2">{e.school}</h4>
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center text-brand font-medium">
                   <p className="italic">{e.degree}</p>
                   {e.period && <span className="text-sm">{e.period}</span>}
                 </div>
                 {e.note && <p className="text-slate-600 mt-2">{e.note}</p>}
               </div>
             ))}
           </div>
        </section>

        {/* Experience */}
        <section className="mb-12">
           <div className="flex items-center gap-3 border-b-2 border-slate-100 pb-2 mb-6">
              <Building2 className="text-brand" size={24} />
              <h3 className="text-xl font-bold tracking-widest uppercase text-slate-800">Experience</h3>
           </div>
           <div className="space-y-10">
             {EXPERIENCE.map((job) => (
               <div key={job.company}>
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2">
                   <h4 className="text-base sm:text-lg font-bold uppercase tracking-widest break-words">{job.company} <span className="text-sm font-medium normal-case text-slate-500">({job.context})</span></h4>
                   <span className="text-slate-500 font-bold text-sm">{job.location}</span>
                 </div>
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 text-brand font-medium">
                   <p className="italic">{job.title}</p>
                   <span className="text-sm">{job.period}</span>
                 </div>
                 <ul className="space-y-3 text-slate-600 list-disc ml-5">
                   {job.points.map((p) => (
                     <li key={p.label} className="pl-2"><strong>{p.label}:</strong> {p.text}</li>
                   ))}
                 </ul>
               </div>
             ))}
           </div>
        </section>

        {/* Distinctions */}
        <section>
           <div className="flex items-center gap-3 border-b-2 border-slate-100 pb-2 mb-6">
              <Trophy className="text-brand" size={24} />
              <h3 className="text-xl font-bold tracking-widest uppercase text-slate-800">Distinctions</h3>
           </div>
           <div className="space-y-6">
             {DISTINCTIONS.map((d) => (
               <div key={d.label} className="grid md:grid-cols-[200px_1fr] gap-4">
                 <h4 className="font-bold text-slate-800">{d.label}</h4>
                 <p className="text-slate-600 leading-relaxed">{d.text}</p>
               </div>
             ))}
           </div>
        </section>

      </div>
    </div>
  );
}
