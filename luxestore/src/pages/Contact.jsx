import { useState } from 'react'
import {
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
  PaperAirplaneIcon,
} from '@heroicons/react/24/outline'

const contactInfo = [
  { icon: EnvelopeIcon, label: 'Email Us', value: 'hello@luxestore.com', sub: 'We reply within 2 hours', color: 'text-amber-400', bg: 'bg-amber-400/10' },
  { icon: PhoneIcon,    label: 'Call Us',  value: '+1 (800) 555-LUXE',   sub: 'Mon–Fri, 9am–6pm EST',  color: 'text-blue-400',  bg: 'bg-blue-400/10' },
  { icon: MapPinIcon,   label: 'Visit Us', value: '42 Luxe Avenue, Berlin', sub: 'By appointment only',  color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  { icon: ClockIcon,    label: 'Hours',    value: 'Mon–Fri: 9am–6pm',    sub: 'Sat: 10am–4pm',         color: 'text-violet-400', bg: 'bg-violet-400/10' },
]

const topics = ['General Enquiry', 'Order Support', 'Returns & Refunds', 'Partnership', 'Press', 'Other']

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'General Enquiry', message: '' })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required'
    if (!form.message.trim() || form.message.length < 10) e.message = 'Message must be at least 10 characters'
    return e
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    setTimeout(() => { setLoading(false); setSubmitted(true) }, 1500)
  }

  const update = (field, val) => {
    setForm(prev => ({ ...prev, [field]: val }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  return (
    <div className="pt-24 pb-20 min-h-screen">
      {/* Header */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-amber-400/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-5 md:px-8 relative z-10 text-center">
          <span className="inline-block text-xs font-medium text-amber-400 tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">
            Get in Touch
          </span>
          <h1 className="font-display text-5xl md:text-6xl font-bold text-obsidian-50 leading-tight mb-4">
            We're Here to <span className="text-amber-400">Help</span>
          </h1>
          <p className="text-obsidian-400 text-lg max-w-xl mx-auto">
            Have a question, concern, or just want to say hello?
            Our team is always happy to hear from you.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {contactInfo.map((info, i) => {
            const Icon = info.icon
            return (
              <div key={i} className="card-glass p-6 group">
                <div className={`w-10 h-10 rounded-xl ${info.bg} flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className={`w-5 h-5 ${info.color}`} />
                </div>
                <div className="text-xs text-obsidian-500 uppercase tracking-widest mb-1 font-medium">{info.label}</div>
                <div className="text-sm font-semibold text-obsidian-100 mb-1">{info.value}</div>
                <div className="text-xs text-obsidian-500">{info.sub}</div>
              </div>
            )
          })}
        </div>

        {/* Main Form + FAQ */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-3 card-glass p-8 md:p-10">
            {submitted ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-5">
                  <CheckCircleIcon className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="font-display text-2xl font-bold text-obsidian-50 mb-3">Message Sent!</h3>
                <p className="text-obsidian-400 text-sm max-w-sm mx-auto">
                  Thanks for reaching out, <span className="text-obsidian-200">{form.name}</span>.
                  We'll get back to you at <span className="text-obsidian-200">{form.email}</span> within 2 hours.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setForm({ name: '', email: '', topic: 'General Enquiry', message: '' }) }}
                  className="btn-outline mt-8 text-sm py-2.5 px-6"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-display text-2xl font-bold text-obsidian-50 mb-2">Send a Message</h2>
                <p className="text-sm text-obsidian-500 mb-8">Fill out the form and we'll respond within 2 hours.</p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-medium text-obsidian-400 mb-2 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => update('name', e.target.value)}
                        placeholder="Sofia Andreou"
                        className={`input-field ${errors.name ? 'border-coral-500/60' : ''}`}
                      />
                      {errors.name && <p className="text-xs text-coral-400 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-obsidian-400 mb-2 uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => update('email', e.target.value)}
                        placeholder="sofia@example.com"
                        className={`input-field ${errors.email ? 'border-coral-500/60' : ''}`}
                      />
                      {errors.email && <p className="text-xs text-coral-400 mt-1">{errors.email}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-obsidian-400 mb-2 uppercase tracking-wider">Topic</label>
                    <select
                      value={form.topic}
                      onChange={(e) => update('topic', e.target.value)}
                      className="input-field cursor-pointer"
                    >
                      {topics.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-obsidian-400 mb-2 uppercase tracking-wider">Message</label>
                    <textarea
                      rows={5}
                      value={form.message}
                      onChange={(e) => update('message', e.target.value)}
                      placeholder="Tell us how we can help you..."
                      className={`input-field resize-none ${errors.message ? 'border-coral-500/60' : ''}`}
                    />
                    {errors.message && <p className="text-xs text-coral-400 mt-1">{errors.message}</p>}
                    <p className="text-xs text-obsidian-600 mt-1">{form.message.length} characters</p>
                  </div>

                  <button type="submit" disabled={loading} className="btn-primary justify-center py-4 disabled:opacity-70">
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                    ) : (
                      <>
                        Send Message
                        <PaperAirplaneIcon className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* FAQ */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h3 className="font-display text-xl font-bold text-obsidian-100 mb-2">Common Questions</h3>
            {[
              { q: 'How long does shipping take?', a: 'Standard shipping takes 3–5 business days. Express shipping (1–2 days) is available at checkout.' },
              { q: 'What is your return policy?', a: 'We offer a 30-day no-hassle return policy. Items must be in original condition with packaging.' },
              { q: 'Do you ship internationally?', a: 'Yes! We ship to 40+ countries. International delivery takes 7–14 business days.' },
              { q: 'How can I track my order?', a: 'Once shipped, you\'ll receive a tracking email with a real-time link to follow your package.' },
              { q: 'Are all products authentic?', a: 'Absolutely. We work directly with brands and authorized distributors. 100% authentic, guaranteed.' },
            ].map((faq, i) => (
              <div key={i} className="card-glass p-5 group">
                <h4 className="text-sm font-semibold text-obsidian-100 mb-2 group-hover:text-amber-400 transition-colors duration-200">{faq.q}</h4>
                <p className="text-xs text-obsidian-500 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
