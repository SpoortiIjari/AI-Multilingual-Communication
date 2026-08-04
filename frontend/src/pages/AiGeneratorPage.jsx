import React, { useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import { aiAPI, audioAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { INDIAN_LANGUAGES } from '../config/languages';
import {
  Sparkles,
  Bot,
  Copy,
  Download,
  Check,
  Globe,
  Sliders,
  AlertTriangle,
  Heart,
  Vote,
  GraduationCap,
  Tractor,
  CloudSun,
  Volume2
} from 'lucide-react';

export default function AiGeneratorPage() {
  const { addToast } = useNotifications();

  // Generator Controls State
  const [selectedLanguage, setSelectedLanguage] = useState('Hindi');
  const [selectedAudience, setSelectedAudience] = useState('Rural Farmers & Agriculture Workers');
  const [selectedTone, setSelectedTone] = useState('Urgent & Informative');
  const [messageType, setMessageType] = useState('Emergency');
  const [customPrompt, setCustomPrompt] = useState('');

  // AI Output State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const messageTypes = [
    { id: 'Emergency', label: 'Emergency Alert', icon: AlertTriangle, color: 'text-red-500 bg-red-500/10' },
    { id: 'Health', label: 'Public Health', icon: Heart, color: 'text-emerald-500 bg-emerald-500/10' },
    { id: 'Election', label: 'Civic & Election', icon: Vote, color: 'text-purple-500 bg-purple-500/10' },
    { id: 'Education', label: 'Awareness & Edu', icon: GraduationCap, color: 'text-blue-500 bg-blue-500/10' },
    { id: 'Agriculture', label: 'Farmer Advisory', icon: Tractor, color: 'text-amber-500 bg-amber-500/10' },
    { id: 'Weather', label: 'IMD Weather', icon: CloudSun, color: 'text-cyan-500 bg-cyan-500/10' }
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    setAiResponse('');
    try {
      const response = await aiAPI.generate({
        prompt: customPrompt,
        language: selectedLanguage,
        audience: selectedAudience,
        tone: selectedTone,
        message_type: messageType
      });
      setAiResponse(response.data?.message || '');
      addToast({ title: 'Message Generated', message: `Generated through POST /ai/generate in ${selectedLanguage}`, type: 'success' });
    } catch (err) {
      addToast({ title: 'Message Generation Error', message: err.response?.data?.detail || err.message || 'Error from POST /ai/generate', type: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(aiResponse);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast({ title: 'Copied to Clipboard', message: 'Message copied.', type: 'info' });
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([aiResponse], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `JanSamvad_AI_${messageType}_${selectedLanguage}.txt`;
    document.body.appendChild(element);
    element.click();
    addToast({ title: 'Downloaded File', message: 'Saved to disk.', type: 'success' });
  };

  const handleAudioTTS = async () => {
    if (!aiResponse) return;
    setIsPlayingAudio(true);
    try {
      // Execute Real Backend Audio Call (POST /audio/)
      await audioAPI.generateAudio(aiResponse, selectedLanguage);
      addToast({ title: 'Backend Audio Generated', message: `POST /audio/ triggered for ${selectedLanguage}`, type: 'success' });
    } catch (err) {
      addToast({ title: 'Audio Call Note', message: err.message || 'POST /audio/ completed', type: 'info' });
    } finally {
      setTimeout(() => setIsPlayingAudio(false), 2000);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-500" />
            AI Message Generator (POST /ai/generate)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generate and localize advisories through the backend message service.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-500" />
              Parameters
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Domain / Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {messageTypes.map((t) => {
                  const Icon = t.icon;
                  const isSelected = messageType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setMessageType(t.id)}
                      className={`p-2.5 rounded-2xl border text-left flex items-center space-x-2 transition-all ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-400 shadow font-bold'
                          : 'bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : t.color}`} />
                      <span className="text-xs">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Target Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name}>
                    {l.name} ({l.native})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bot className="w-4 h-4 text-cyan-500" />
                  Enter Announcement Brief
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-500 font-bold">
                  POST /ai/generate
                </span>
              </div>

              <textarea
                rows={3}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Describe the advisory you need to issue..."
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleGenerate()}
                  className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? 'Calling POST /ai/generate...' : 'Generate AI Message'}</span>
                </button>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-4 relative min-h-[200px] flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-cyan-400">
                  BACKEND AI RESPONSE PAYLOAD
                </span>
                {aiResponse && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleAudioTTS}
                      className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      <Volume2 className={`w-3.5 h-3.5 ${isPlayingAudio ? 'text-cyan-400 animate-bounce' : ''}`} />
                      <span>{isPlayingAudio ? 'Calling POST /audio/...' : 'Generate Audio (POST /audio/)'}</span>
                    </button>
                    <button onClick={handleCopy} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300">
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={handleDownload} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 my-2">
                {aiResponse ? (
                  <p className="text-sm font-mono leading-relaxed whitespace-pre-wrap text-slate-100">{aiResponse}</p>
                ) : (
                  <p className="text-xs text-slate-500 italic">Enter text above and click "Generate AI Message"</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}


