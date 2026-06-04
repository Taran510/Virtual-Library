import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ParticleBg } from '../components/common/ParticleBg';
import { BookOpen, Shield, Globe, Award, ChevronDown, BookMarked, UserCheck, BarChart4, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { label: 'Digital Books', val: '25,000+' },
    { label: 'Active Readers', val: '12,000+' },
    { label: 'Monthly Borrows', val: '45,000+' },
    { label: 'Hold Fulfillments', val: '99.2%' },
  ];

  const features = [
    { 
      title: 'Smart Digital Library', 
      desc: 'Access PDF eBooks anywhere. Read online with our premium browser viewer or download locally depending on set permissions.',
      icon: BookOpen 
    },
    { 
      title: 'Queue Hold System', 
      desc: 'Automatic waitlists for checked-out items. Get auto-notified the instant a hold becomes available for checkout.',
      icon: BookMarked 
    },
    { 
      title: 'Real-time Telemetry', 
      desc: 'Robust analytical trackers for librarians. Oversee circulation volumes, track return rates, and export CSV/PDF reports.',
      icon: BarChart4 
    },
    { 
      title: 'Enterprise Security', 
      desc: 'Fortified by Spring Security with JWT tokens, password hashing, activity audit trails, and strict path protections.',
      icon: Shield 
    },
  ];

  const faqs = [
    { q: 'How does the book reservation queue work?', a: 'If a book is out of stock (available copies = 0), you can place a reservation. When another student returns that title, our backend automatically completes your hold request and fires a system alert. You have a 3-day hold window to pick it up.' },
    { q: 'Can I read books directly on my tablet/phone?', a: 'Yes! Aetheria features a mobile-responsive interface. Digital items can be read inside our custom online glass viewer or downloaded to your device if permitted by librarians.' },
    { q: 'How are late returns calculated?', a: 'Our automated circulation engine tracks due dates. Late returns trigger a daily fine of ₹0.50. Fines must be paid off at the desk before new checkout actions are authorized.' },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-800 dark:bg-[#0b0c14] dark:text-slate-100 selection:bg-brand-500 selection:text-white transition-colors duration-300">
      {/* Dynamic constellation bg */}
      <ParticleBg />

      {/* Decorative gradient glowing spheres */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-brand-500/5 dark:bg-brand-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-[400px] w-[400px] rounded-full bg-purple-500/5 dark:bg-purple-500/10 blur-[130px] pointer-events-none" />

      {/* Landing Navbar */}
      <nav className="relative z-10 flex h-20 items-center justify-between px-6 md:px-12 border-b border-slate-200/50 dark:border-white/5 backdrop-blur-sm bg-white/40 dark:bg-[#0b0c14]/40">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-500/25">
            V
          </div>
          <span className="font-sans font-bold text-lg tracking-wider text-slate-800 dark:text-white">VIRTUAL LIBRARY</span>
        </div>
        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          
          <Link to="/login" className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors">
            Sign In
          </Link>
          <Link to="/register" className="rounded-lg bg-brand-600 hover:bg-brand-500 text-sm font-semibold text-white px-5 py-2.5 transition-all duration-300 shadow-lg shadow-brand-500/20">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-20 pb-16 md:pt-32">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 dark:border-brand-500/30 bg-brand-500/5 dark:bg-brand-500/10 px-4 py-1.5 text-xs text-brand-500 dark:text-brand-400 font-bold mb-6 tracking-wide uppercase">
            <Award className="h-3.5 w-3.5" /> Next-Gen Library Automation
          </div>
          <h1 className="font-sans font-extrabold text-4xl md:text-6xl lg:text-7xl leading-tight text-slate-800 dark:text-white tracking-tight">
            The Digital Heart of <br/>
            <span className="bg-gradient-to-r from-brand-500 via-indigo-500 to-purple-500 dark:from-brand-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              Academic Knowledge
            </span>
          </h1>
          <p className="mt-6 text-base md:text-xl text-slate-650 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Virtual Library seamlessly orchestrates eBook deliveries, reservations, borrow workflows, and library telemetry into a unified SaaS experience.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 font-semibold text-white transition-all shadow-lg shadow-brand-500/25">
              Create Library Account
            </Link>
            <Link to="/login" className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 bg-white/60 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 font-semibold text-slate-700 dark:text-white transition-all backdrop-blur-sm shadow-sm dark:shadow-none">
              Explore Demo Dashboard
            </Link>
          </div>
        </motion.div>

        {/* 3D Floating Hero Image / Card Representation */}
        <motion.div 
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative mt-20 w-full max-w-5xl rounded-2xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-[#111322]/50 p-2 shadow-2xl backdrop-blur-sm"
        >
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-brand-500/5 to-purple-500/5 dark:from-brand-500/10 dark:to-purple-500/10 opacity-30 blur-2xl pointer-events-none" />
          <div className="rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden shadow-inner bg-white/80 dark:bg-[#0b0c14]/80">
            {/* Mock system workspace layout header */}
            <div className="flex h-12 items-center justify-between border-b border-slate-100 dark:border-white/5 px-4 bg-slate-50 dark:bg-[#111322]">
              <div className="flex gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500/60" />
                <span className="h-3 w-3 rounded-full bg-amber-500/60" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/60" />
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500 select-none">virtual-library-dashboard.com</span>
              <div className="w-12" />
            </div>
            
            {/* Visual representation of grid charts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
              <div className="col-span-2 rounded-xl bg-slate-50/60 dark:bg-[#111322]/60 p-5 border border-slate-200 dark:border-white/5 text-left">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase">Circulation Activity</span>
                  <span className="text-[10px] text-brand-600 dark:text-emerald-400 rounded bg-brand-500/10 dark:bg-emerald-500/10 px-1.5 py-0.5">Live telemetry</span>
                </div>
                {/* Mock chart layout lines */}
                <div className="flex items-end gap-3 h-40 pt-4 border-b border-slate-200 dark:border-white/5">
                  <div className="w-full bg-brand-500/10 dark:bg-brand-500/20 rounded-t h-1/3" />
                  <div className="w-full bg-brand-500/30 dark:bg-brand-500/40 rounded-t h-1/2" />
                  <div className="w-full bg-brand-500/20 dark:bg-brand-500/30 rounded-t h-2/5" />
                  <div className="w-full bg-brand-500/60 dark:bg-brand-500/70 rounded-t h-4/5" />
                  <div className="w-full bg-brand-500/80 dark:bg-brand-500/90 rounded-t h-[95%]" />
                  <div className="w-full bg-brand-600 rounded-t h-3/4" />
                </div>
                <div className="flex justify-between text-[9px] text-slate-400 dark:text-slate-500 mt-2">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50/60 dark:bg-[#111322]/60 p-5 border border-slate-200 dark:border-white/5 text-left flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase block mb-1">Weekly Checkouts</span>
                  <h3 className="font-sans font-extrabold text-3xl text-slate-800 dark:text-white">4,289</h3>
                  <span className="text-xs text-brand-500 dark:text-brand-400 font-semibold">+18.4% since last month</span>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/5">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    <span>Digital Downloads</span>
                    <span className="font-semibold text-slate-700 dark:text-white">72%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="bg-brand-500 h-full rounded-full w-[72%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Metrics Section */}
      <section className="relative z-10 py-16 border-y border-slate-200 dark:border-white/5 bg-white/40 dark:bg-[#0b0c14]/40">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <h3 className="font-sans font-extrabold text-3xl md:text-5xl text-slate-800 dark:text-white mb-2">{stat.val}</h3>
                <p className="text-xs md:text-sm text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section className="relative z-10 py-24 max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-16">
          <h2 className="font-sans font-extrabold text-3xl md:text-4xl text-slate-800 dark:text-white">Engineered For Dynamic Libraries</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-xl mx-auto">Discover Virtual Library’s enterprise framework features constructed for robust, high-volume library automation.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="glass-card rounded-2xl p-6 text-left flex flex-col h-full justify-between">
                <div>
                  <div className="h-12 w-12 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-500 dark:text-brand-400 flex items-center justify-center mb-6">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-white mb-3">{feat.title}</h3>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQS Section */}
      <section className="relative z-10 py-24 border-t border-slate-200 dark:border-white/5 bg-slate-100/50 dark:bg-[#0b0c14]/30">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="font-sans font-extrabold text-3xl text-center text-slate-800 dark:text-white mb-12">Frequently Asked Questions</h2>
          <div className="flex flex-col gap-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="glass-card rounded-2xl p-5 text-left cursor-pointer select-none"
              >
                <div className="flex justify-between items-center gap-4">
                  <span className="font-semibold text-sm md:text-base text-slate-800 dark:text-white">{faq.q}</span>
                  <ChevronDown className={`h-4 w-4 text-slate-500 dark:text-slate-400 transition-transform ${activeFaq === idx ? 'rotate-180' : ''}`} />
                </div>
                {activeFaq === idx && (
                  <p className="mt-4 text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-200 dark:border-white/5 pt-4">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="relative z-10 py-12 border-t border-slate-200 dark:border-white/5 text-center text-xs text-slate-500 dark:text-slate-650">
        <p>© 2026 Virtual Library Inc. All rights reserved.</p>
        <p className="mt-2 text-slate-500 dark:text-slate-600">Designed with glassmorphism architecture tokens & Framer Motion.</p>
      </footer>
    </div>
  );
};
