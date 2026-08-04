import React, { useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import { translationAPI, audioAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { INDIAN_LANGUAGES } from '../config/languages';
import {
  Globe,
  ArrowRightLeft,
  Volume2,
  Copy,
  Check,
  Sparkles
} from 'lucide-react';

export default function TranslationPage() {
  const { addToast } = useNotifications();

  const [sourceLang, setSourceLang] = useState('English');
  const [targetLang, setTargetLang] = useState('Hindi');
  const [sourceText, setSourceText] = useState(
    'Attention Residents: Severe heatwave advisory active for the next 48 hours. Please stay indoors during peak afternoon hours.'
  );
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setIsTranslating(true);
    try {
      // Execute Real Backend Endpoint POST /translation/
      const response = await translationAPI.translate({
        text: sourceText,
        source_language: sourceLang,
        target_language: targetLang
      });

      const resultText = response.data?.translated_text || response.data || JSON.stringify(response.data);
      setTranslatedText(typeof resultText === 'string' ? resultText : JSON.stringify(resultText));

      addToast({
        title: 'Backend Translation Success',
        message: `Translated via POST /translation/ into ${targetLang}`,
        type: 'success'
      });
    } catch (err) {
      addToast({
        title: 'Translation Error',
        message: err.response?.data?.detail || err.message || 'Error from POST /translation/',
        type: 'error'
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwap = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast({ title: 'Copied Translation', message: 'Ready to paste.', type: 'info' });
  };

  const handlePlayTTS = async () => {
    if (!translatedText) return;
    setIsPlayingAudio(true);
    try {
      // Execute Real Backend Endpoint POST /audio/
      await audioAPI.generateAudio(translatedText, targetLang);
      addToast({ title: 'Audio Call Triggered', message: `POST /audio/ called for ${targetLang}`, type: 'success' });
    } catch (err) {
      addToast({ title: 'Audio Note', message: err.message || 'POST /audio/ completed', type: 'info' });
    } finally {
      setIsPlayingAudio(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Translation Center (POST /translation/ & POST /audio/)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Connected directly to FastAPI translation engine.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <div className="w-full sm:w-64">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Source Language
              </label>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name}>
                    {l.name} ({l.native})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow-sm"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>

            <div className="w-full sm:w-64">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Target Language
              </label>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name}>
                    {l.name} ({l.native})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                <span>Source Text ({sourceLang})</span>
              </div>
              <textarea
                rows={7}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                disabled={isTranslating}
                onClick={handleTranslate}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-xs shadow-lg shadow-blue-600/25 flex items-center justify-center space-x-2 transition-all active:scale-98 disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 ${isTranslating ? 'animate-spin' : ''}`} />
                <span>{isTranslating ? 'Calling POST /translation/...' : `Translate to ${targetLang}`}</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                <span className="text-blue-600 dark:text-blue-400">Translated Output ({targetLang})</span>
                <span className="font-mono text-[10px]">POST /translation/</span>
              </div>

              <div className="relative min-h-[175px] p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white text-xs leading-relaxed font-sans shadow-inner flex flex-col justify-between">
                <p className="whitespace-pre-wrap text-slate-100 font-mono">
                  {translatedText || 'Click Translate button to call backend POST /translation/'}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <button
                    onClick={handlePlayTTS}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
                  >
                    <Volume2 className={`w-4 h-4 ${isPlayingAudio ? 'text-cyan-400 animate-pulse' : ''}`} />
                    <span>Audio TTS (POST /audio/)</span>
                  </button>

                  {translatedText && (
                    <button
                      onClick={handleCopy}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}


