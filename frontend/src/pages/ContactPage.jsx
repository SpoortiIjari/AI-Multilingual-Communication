import React, { useState } from 'react';
import PublicLayout from '../layouts/PublicLayout';
import { feedbackAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  HelpCircle,
  ChevronDown,
  Radio
} from 'lucide-react';

export default function ContactPage() {
  const { addToast } = useNotifications();

  const [openFaq, setOpenFaq] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formState, setFormState] = useState({
    campaign_id: '',
    audience_id: '',
    rating: 5,
    comment: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Execute Real Backend Call: POST /feedback/
      await feedbackAPI.create(formState);
      addToast({
        title: 'Feedback Submitted to Backend',
        message: 'Feedback record stored via POST /feedback/',
        type: 'success'
      });
      setFormState({ campaign_id: '', audience_id: '', rating: 5, comment: '' });
    } catch (err) {
      addToast({
        title: 'Submission Failed',
        message: err.response?.data?.detail || err.message,
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="py-16 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
              Contact & Feedback Portal (POST /feedback/)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-3">
              Directly connected to backend feedback recording endpoints.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Submit Platform Feedback (POST /feedback/)
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Campaign ID</label>
                    <input
                      type="number"
                      required
                      value={formState.campaign_id}
                      onChange={(e) => setFormState({ ...formState, campaign_id: Number(e.target.value) })}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Audience ID</label>
                    <input
                      type="number"
                      required
                      value={formState.audience_id}
                      onChange={(e) => setFormState({ ...formState, audience_id: Number(e.target.value) })}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Rating (1 to 5 Stars)</label>
                  <select
                    value={formState.rating}
                    onChange={(e) => setFormState({ ...formState, rating: Number(e.target.value) })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold"
                  >
                    <option value={5}>5 Stars - Excellent Broadcast</option>
                    <option value={4}>4 Stars - Good</option>
                    <option value={3}>3 Stars - Average</option>
                    <option value={2}>2 Stars - Poor</option>
                    <option value={1}>1 Star - Critical Issue</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Comment / Feedback</label>
                  <textarea
                    rows={4}
                    required
                    value={formState.comment}
                    onChange={(e) => setFormState({ ...formState, comment: e.target.value })}
                    placeholder="Enter feedback to save in backend database..."
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-sm shadow-xl shadow-blue-600/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting to POST /feedback/...' : 'Submit Feedback to Backend'}</span>
                </button>
              </form>
            </div>

            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                    NDMA Control Room (New Delhi)
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 font-bold">
                    HQ
                  </span>
                </div>

                <div className="h-52 w-full rounded-2xl bg-slate-950 border border-slate-800 relative overflow-hidden flex items-center justify-center">
                  <div className="relative text-center p-4">
                    <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center mx-auto mb-2 animate-bounce">
                      <Radio className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-white">NDMA Bhawan, Safdarjung Enclave</p>
                    <p className="text-[11px] text-slate-400">New Delhi, Delhi 110029</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-2">
                <HelpCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {[{ q: 'Which services are connected?', a: 'Campaign, audience, notification, translation, audio, analytics, and feedback actions use the platform backend API.' }, { q: 'Where is feedback stored?', a: 'Feedback is submitted to the backend feedback endpoint and stored by its configured database.' }].map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden">
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full p-5 text-left flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}


