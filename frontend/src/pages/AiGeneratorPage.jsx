import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Sliders,
  AlertTriangle,
  Heart,
  Vote,
  GraduationCap,
  Tractor,
  CloudSun,
  Volume2,
  AlertCircle
} from 'lucide-react';

export default function AiGeneratorPage() {
  const navigate = useNavigate();
  const { addToast } = useNotifications();

  // Generator Controls State
  const [selectedLanguage, setSelectedLanguage] = useState('Hindi');
  const [selectedAudience, setSelectedAudience] = useState(
    'Rural Farmers & Agriculture Workers'
  );
  const [selectedTone, setSelectedTone] = useState('Urgent & Informative');
  const [messageType, setMessageType] = useState('Emergency');
  const [customPrompt, setCustomPrompt] = useState('');

  // AI Output State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [toneCheck, setToneCheck] = useState(null);

  const messageTypes = [
    {
      id: 'Emergency',
      label: 'Emergency Alert',
      icon: AlertTriangle,
      color: 'text-red-500 bg-red-500/10'
    },
    {
      id: 'Health',
      label: 'Public Health',
      icon: Heart,
      color: 'text-emerald-500 bg-emerald-500/10'
    },
    {
      id: 'Election',
      label: 'Civic & Election',
      icon: Vote,
      color: 'text-purple-500 bg-purple-500/10'
    },
    {
      id: 'Education',
      label: 'Awareness & Edu',
      icon: GraduationCap,
      color: 'text-blue-500 bg-blue-500/10'
    },
    {
      id: 'Agriculture',
      label: 'Farmer Advisory',
      icon: Tractor,
      color: 'text-amber-500 bg-amber-500/10'
    },
    {
      id: 'Weather',
      label: 'IMD Weather',
      icon: CloudSun,
      color: 'text-cyan-500 bg-cyan-500/10'
    }
  ];

  const handleGenerate = async () => {
    if (!customPrompt.trim()) {
      addToast({
        title: 'Enter a Brief',
        message: 'Please describe the advisory you want to generate.',
        type: 'error'
      });
      return;
    }

    setIsGenerating(true);
    setAiResponse('');
    setToneCheck(null);

    try {
      const response = await aiAPI.generate({
        prompt: customPrompt,
        language: selectedLanguage,
        audience: selectedAudience,
        tone: selectedTone,
        message_type: messageType
      });

      console.log('AI Response:', response.data);

      // Store generated message
      const generatedMessage = response.data?.message || '';



      setAiResponse(generatedMessage);

      setToneCheck(response.data?.tone_check || null);

      if (generatedMessage) {
        navigate('/review', {
          state: {
            message: generatedMessage,
            language: selectedLanguage,
            audience: selectedAudience,
            tone: selectedTone,
            messageType: messageType
          }
        });
      }

      addToast({
        title: 'Message Generated',
        message: 'AI draft generated successfully.',
        type: 'success'
      });

      // Go to Human Review page
      if (generatedMessage) {
        navigate('/review', {
          state: {
            message: generatedMessage,
            language: selectedLanguage,
            audience: selectedAudience,
            tone: selectedTone,
            messageType: messageType
          }
        });
      }
    } catch (err) {
      addToast({
        title: 'Message Generation Error',
        message:
          err.response?.data?.detail ||
          err.message ||
          'Error from POST /ai/generate',
        type: 'error'
      });
    } finally {
      setIsGenerating(false);
    }
  };


  const handleCopy = () => {
    navigator.clipboard.writeText(aiResponse);
    setCopied(true);

    setTimeout(() => setCopied(false), 2000);

    addToast({
      title: 'Copied to Clipboard',
      message: 'Message copied.',
      type: 'info'
    });
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([aiResponse], {
      type: 'text/plain'
    });

    element.href = URL.createObjectURL(file);
    element.download = `JanSamvad_AI_${messageType}_${selectedLanguage}.txt`;

    document.body.appendChild(element);
    element.click();

    document.body.removeChild(element);
    URL.revokeObjectURL(element.href);

    addToast({
      title: 'Downloaded File',
      message: 'Saved to disk.',
      type: 'success'
    });
  };

  const handleAudioTTS = async () => {
    if (!aiResponse) return;

    setIsPlayingAudio(true);

    try {
      // Execute Real Backend Audio Call (POST /audio/)
      await audioAPI.generateAudio(aiResponse, selectedLanguage);

      addToast({
        title: 'Backend Audio Generated',
        message: `POST /audio/ triggered for ${selectedLanguage}`,
        type: 'success'
      });
    } catch (err) {
      addToast({
        title: 'Audio Call Note',
        message:
          err.response?.data?.detail ||
          err.message ||
          'POST /audio/ completed',
        type: 'info'
      });
    } finally {
      setTimeout(() => setIsPlayingAudio(false), 2000);
    }
  };
  const formatAIMessage = (text) => {
    if (!text) return [];

    // Convert literal \n into real line breaks
    const cleanedText = text
      .replace(/\\n/g, '\n')
      .replace(/\r/g, '');

    return cleanedText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  };

  return (
    <AppLayout>
      <div className="space-y-6">

        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-500" />
            AI Message Generator
          </h1>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generate and localize advisories through the backend message service.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT SIDE - PARAMETERS */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-5">

            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-500" />
              Parameters
            </h3>

            {/* Message Type */}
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
                      className={`p-2.5 rounded-2xl border text-left flex items-center space-x-2 transition-all ${isSelected
                        ? 'bg-blue-600 text-white border-blue-400 shadow font-bold'
                        : 'bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                        }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${isSelected ? 'text-white' : t.color
                          }`}
                      />

                      <span className="text-xs">
                        {t.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language */}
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

          {/* RIGHT SIDE */}
          <div className="lg:col-span-2 space-y-6">

            {/* Prompt Box */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">

              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bot className="w-4 h-4 text-cyan-500" />
                  Enter Announcement Brief
                </h3>

                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-500 font-bold">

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
                  onClick={handleGenerate}
                  className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Sparkles
                    className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''
                      }`}
                  />

                  <span>
                    {isGenerating
                      ? 'Calling POST /ai/generate...'
                      : 'Generate AI Message'}
                  </span>
                </button>
              </div>
            </div>

            {/* AI RESPONSE */}
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-4 relative min-h-[200px] flex flex-col justify-between">

              <div className="flex items-center justify-between pb-3 border-b border-slate-800">

                <span className="text-xs font-mono font-bold text-cyan-400">
                  GENERATED MESSAGE
                </span>

                {aiResponse && (
                  <div className="flex items-center space-x-2">

                    <button
                      onClick={handleAudioTTS}
                      className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      <Volume2
                        className={`w-3.5 h-3.5 ${isPlayingAudio
                          ? 'text-cyan-400 animate-bounce'
                          : ''
                          }`}
                      />

                      <span>
                        {isPlayingAudio
                          ? 'Calling POST /audio/...'
                          : 'Generate Audio (POST /audio/)'}
                      </span>
                    </button>

                    <button
                      onClick={handleCopy}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      onClick={handleDownload}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                  </div>
                )}
              </div>

              {/* Generated Message */}
              <div className="flex-1 my-2">

                {aiResponse ? (
                  <div className="space-y-3 text-sm leading-relaxed text-slate-100">
                    {formatAIMessage(aiResponse).map((line, index) => {
                      const cleanLine = line.replace(/\*\*/g, '');

                      const isHeading =
                        cleanLine.includes('URGENT') ||
                        cleanLine.includes('SAFETY ALERT') ||
                        cleanLine.includes('WHAT YOU SHOULD DO') ||
                        cleanLine.endsWith(':');

                      return (
                        <p
                          key={index}
                          className={
                            isHeading
                              ? 'font-bold text-cyan-300 text-sm'
                              : 'text-slate-200'
                          }
                        >
                          {cleanLine}
                        </p>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Enter text above and click "Generate AI Message"
                  </p>
                )}

              </div>

              {/* TONE CHECK */}
              {toneCheck && (
                <div className="mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">

                  <div className="flex items-center justify-between mb-3">

                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-400" />

                      <h3 className="text-sm font-bold text-amber-400">
                        Tone Check
                      </h3>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold">
                      {toneCheck.detected_tone || 'Unknown'}
                    </span>

                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">

                    <div className="p-3 rounded-xl bg-slate-950/50">
                      <p className="text-slate-500 mb-1">
                        Requested Tone
                      </p>

                      <p className="text-white font-semibold">
                        {toneCheck.requested_tone || selectedTone}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950/50">
                      <p className="text-slate-500 mb-1">
                        Detected Tone
                      </p>

                      <p className="text-white font-semibold">
                        {toneCheck.detected_tone || 'Unknown'}
                      </p>
                    </div>

                  </div>

                  {toneCheck.warning && (
                    <div className="mt-3 pt-3 border-t border-amber-500/20">

                      <p className="text-xs text-amber-200">
                        ⚠️ {toneCheck.warning}
                      </p>

                    </div>
                  )}

                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}