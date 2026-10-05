import React, { useState } from 'react';
import { Mail, HelpCircle, Heart, ShieldCheck, Sprout, Send, Sparkles, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AboutContactView() {
  const { addToast } = useAuth();
  
  // Contact Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      addToast("Required Fields", "Please populate name, email, and message lines.", "error");
      return;
    }

    setSubmitting(true);
    // Simulate API request latency
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setSubmitting(false);

    setName('');
    setEmail('');
    setMessage('');
    addToast("Ticket Created", "Your support coordinates were received. Elena or artisans will answer within 12 hours!", "success");
  };

  const faqs = [
    {
      q: "How does Craftify ensure listings are genuinely handmade?",
      a: "Every artisan requesting to list on Craftify is vetted by our administrators. They must provide video clips of their physical workshops, demonstrating material prep, wheel-throwing, or textile handweaving. Factory lines and mass-produced resellers are strictly barred from the guild."
    },
    {
      q: "What is the 'Artisan Escrow Protection' system?",
      a: "To protect sovereign buyers and local studios, Craftify holds purchased funds securely in escrow. Funds are only distributed to the artisan's local bank account once the package is marked as Delivered and the customer expresses satisfaction. This guarantees both parts are covered."
    },
    {
      q: "Can I request custom specifications (sizing, engravings, custom clay glazes)?",
      a: "Yes! Artisans who support custom orders show a 'Customizable' badge on their listings. You can deal directly with the master maker by coordinating custom parameters in order files or notes, or message them prior to production."
    },
    {
      q: "What are the shipping costs and delivery timelines?",
      a: "Because our items are not warehouse-packed but made to order, shipping is calculated individually. Most items carry a Standard Shipping charge, and delivery typically spans 3 to 14 days depending on workshop locations."
    }
  ];

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-24" id="about-contact-view">
      {/* 1. Header Hero text */}
      <section className="text-center max-w-3xl mx-auto space-y-6 pt-6" id="about-hero">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-mono uppercase tracking-widest font-semibold">
          <Award className="w-3.5 h-3.5" />
          The Craftify Guild Manifesto
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans leading-tight">
          Where Stories Are Carved <br />
          and <span className="text-amber-500">Culture is Preserved</span>
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 font-sans leading-relaxed max-w-xl mx-auto">
          We believe e-commerce should support real human efforts, not industrial factory chains. Craftify was established as a non-profit guild to connect outstanding masters with conscious collectors.
        </p>
      </section>

      {/* 2. Brand pillars / Manifesto */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8" id="manifesto-pillars">
        {[
          {
            icon: <Sprout className="w-8 h-8 text-amber-600" />,
            title: "Ethical Forest & Clay Sourcing",
            desc: "Our woodworkers carve using reclaimed timber from certified sustainable forestry. Our ceramists harvest natural clay near local streams, relying on lead-free, non-toxic glazes."
          },
          {
            icon: <Heart className="w-8 h-8 text-amber-600" />,
            title: "Cultural Heritage Preservation",
            desc: "By purchasing on Craftify, you keep ancient loom-weaving patterns, hand-turned pottery traditions, and leather-tanning guilds alive across multigenerational family workshops."
          },
          {
            icon: <ShieldCheck className="w-8 h-8 text-amber-600" />,
            title: "Fair Escrow Remuneration",
            desc: "Instead of massive intermediaries taking high percentages, we route 85% of each transaction directly to the artisan, providing a stable livelihood for local families."
          }
        ].map((item, idx) => (
          <div key={idx} className="p-8 bg-neutral-50 dark:bg-neutral-900/40 border border-neutral-100 dark:border-neutral-900 rounded-3xl space-y-4">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/25 rounded-2xl w-fit">
              {item.icon}
            </div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">{item.title}</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* 3. Double section: FAQs vs Contact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-6">
        {/* FAQs */}
        <section className="space-y-6" id="faq-section">
          <div>
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white font-sans flex items-center gap-2">
              <HelpCircle className="w-5.5 h-5.5 text-amber-500" />
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-neutral-500 mt-1">Clear insights into our vetting procedures, delivery security, and custom orders.</p>
          </div>

          <div className="space-y-4 font-sans">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left p-5 flex justify-between items-center text-xs font-bold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-950 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="text-lg font-bold font-mono text-amber-500">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs text-neutral-500 dark:text-neutral-450 leading-relaxed border-t border-neutral-50 dark:border-neutral-850">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact form */}
        <section className="space-y-6" id="contact-section">
          <div>
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white font-sans flex items-center gap-2">
              <Mail className="w-5.5 h-5.5 text-amber-500" />
              Guild Coordinator Support
            </h2>
            <p className="text-xs text-neutral-500 mt-1">Having trouble coordinating customized specifications? Drop our guild operators a support ticket.</p>
          </div>

          <form onSubmit={handleContactSubmit} className="p-6 sm:p-8 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-[32px] space-y-4 shadow-sm" id="support-ticket-form">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">My Name</label>
                <input
                  type="text"
                  required
                  placeholder="Elena"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs text-neutral-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="me@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs text-neutral-800 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Inquiry Topic</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-2.5 text-xs text-neutral-850 dark:text-neutral-300 focus:outline-none"
              >
                <option value="General Inquiry">General Guild Inquiry</option>
                <option value="Sellers Registration">Become a Registered Seller</option>
                <option value="Custom Orders support">Help with Custom Orders</option>
                <option value="Escrow payment questions">Escrow Account Payment Dispute</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Detailed Message / Inquiry</label>
              <textarea
                required
                rows={4}
                placeholder="Write your request details here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 text-xs text-neutral-800 dark:text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-95 disabled:opacity-50"
              id="support-submit-btn"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Transmitting Ticket...' : 'Transmit Guild Ticket'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
