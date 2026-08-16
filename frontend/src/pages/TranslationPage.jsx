import React, { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';

import {
  Globe,
  ArrowRightLeft,
  Volume2,
  Copy,
  Check,
  Sparkles,
  Loader2,
  AlertTriangle
} from 'lucide-react';

import { useLocation, useNavigate } from 'react-router-dom';

import { translationAPI, audioAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { INDIAN_LANGUAGES } from '../config/languages';


export default function TranslationPage() {

  const location = useLocation();
  const navigate = useNavigate();

  const { addToast } = useNotifications();


  // ==================================================
  // APPROVED MESSAGE FROM HUMAN REVIEW
  // ==================================================

  const approvedMessage =
    location.state?.approvedMessage || '';


  // Language in which the approved message was generated
  const approvedLanguage =
    location.state?.language || 'English';


  // Languages selected during Human Review
  const selectedLanguages =
    location.state?.selectedLanguages || [];


  // ==================================================
  // STATES
  // ==================================================

  const [sourceLang, setSourceLang] =
    useState(approvedLanguage);

  const [targetLang, setTargetLang] =
    useState(
      selectedLanguages.length > 0
        ? selectedLanguages[0]
        : 'Hindi'
    );

  const [sourceText, setSourceText] =
    useState(approvedMessage);

  const [translatedText, setTranslatedText] =
    useState('');

  const [isTranslating, setIsTranslating] =
    useState(false);

  const [isPlayingAudio, setIsPlayingAudio] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const [fallbackUsed, setFallbackUsed] =
    useState(false);


  // ==================================================
  // LOAD APPROVED MESSAGE
  // ==================================================

  useEffect(() => {

    if (approvedMessage) {
      setSourceText(approvedMessage);
    }

    if (approvedLanguage) {
      setSourceLang(approvedLanguage);
    }

    if (
      selectedLanguages.length > 0 &&
      selectedLanguages[0]
    ) {
      setTargetLang(selectedLanguages[0]);
    }

  }, [
    approvedMessage,
    approvedLanguage,
    selectedLanguages
  ]);


  // ==================================================
  // TRANSLATE APPROVED MESSAGE
  // ==================================================

  const handleTranslate = async () => {

    if (!sourceText.trim()) {

      addToast({
        title: 'No Approved Message',
        message: 'No approved message was received from Human Review.',
        type: 'error'
      });

      return;
    }


    if (!targetLang) {

      addToast({
        title: 'Select Language',
        message: 'Please select a target language.',
        type: 'error'
      });

      return;
    }


    setIsTranslating(true);
    setTranslatedText('');
    setFallbackUsed(false);


    try {

      const response =
        await translationAPI.translate({

          text: sourceText,

          source_language: sourceLang,

          target_language: targetLang

        });


      const data = response.data;


      /*
       * Backend returns:
       *
       * translated_text
       * source_language
       * target_language
       *
       */

      const result =
        data?.translated_text ||
        data?.translation ||
        '';


      if (!result) {

        throw new Error(
          'Translation service returned an empty response.'
        );

      }


      setTranslatedText(result);


      /*
       * Detect English fallback.
       *
       * Your backend uses the original message
       * when the requested language is unavailable.
       */

      if (
        targetLang !== 'English' &&
        result.trim() === sourceText.trim()
      ) {

        setFallbackUsed(true);

        addToast({

          title: 'English Fallback Used',

          message:
            `${targetLang} translation is currently unavailable. The approved English message is being used.`,

          type: 'info'

        });

      } else {

        addToast({

          title: 'Translation Successful',

          message:
            `Approved message translated into ${targetLang}.`,

          type: 'success'

        });

      }


    } catch (error) {

      console.error(
        'Translation Error:',
        error
      );


      addToast({

        title: 'Translation Failed',

        message:
          error.response?.data?.detail ||
          error.message ||
          'Unable to translate the approved message.',

        type: 'error'

      });

    } finally {

      setIsTranslating(false);

    }

  };


  // ==================================================
  // CHANGE TARGET LANGUAGE
  // ==================================================

  const handleTargetLanguageChange = (event) => {

    setTargetLang(event.target.value);

    setTranslatedText('');

    setFallbackUsed(false);

  };


  // ==================================================
  // SWAP SOURCE AND TARGET
  // ==================================================

  const handleSwap = () => {

    const previousSource =
      sourceLang;

    const previousTarget =
      targetLang;


    setSourceLang(previousTarget);

    setTargetLang(previousSource);


    if (translatedText) {

      setSourceText(translatedText);

      setTranslatedText('');

    }

  };


  // ==================================================
  // COPY TRANSLATION
  // ==================================================

  const handleCopy = async () => {

    if (!translatedText) return;


    try {

      await navigator.clipboard.writeText(
        translatedText
      );

      setCopied(true);


      setTimeout(() => {
        setCopied(false);
      }, 2000);


      addToast({

        title: 'Copied',

        message:
          'Translated message copied to clipboard.',

        type: 'info'

      });

    } catch (error) {

      console.error(
        'Copy error:',
        error
      );

      addToast({

        title: 'Copy Failed',

        message:
          'Unable to copy the translated message.',

        type: 'error'

      });

    }

  };


  // ==================================================
  // TEXT TO SPEECH
  // ==================================================

  const handlePlayTTS = async () => {

    if (!translatedText) {

      addToast({

        title: 'No Translation',

        message:
          'Translate the approved message first.',

        type: 'error'

      });

      return;

    }


    if (isPlayingAudio) return;


    setIsPlayingAudio(true);


    try {

      const response =
        await audioAPI.generateAudio(
          translatedText,
          targetLang
        );


      const audioBlob =
        new Blob(
          [response.data],
          {
            type:
              response.headers?.['content-type'] ||
              'audio/mpeg'
          }
        );


      const audioUrl =
        URL.createObjectURL(audioBlob);


      const audio =
        new Audio(audioUrl);


      audio.onended = () => {

        setIsPlayingAudio(false);

        URL.revokeObjectURL(audioUrl);

      };


      audio.onerror = () => {

        setIsPlayingAudio(false);

        URL.revokeObjectURL(audioUrl);


        addToast({

          title: 'Audio Playback Error',

          message:
            'The generated audio could not be played.',

          type: 'error'

        });

      };


      await audio.play();


      addToast({

        title: 'Audio Playing 🔊',

        message:
          `Generated ${targetLang} audio successfully.`,

        type: 'success'

      });


    } catch (error) {

      console.error(
        'TTS Error:',
        error
      );


      setIsPlayingAudio(false);


      addToast({

        title: 'Audio Generation Failed',

        message:
          error.response?.data?.detail ||
          error.message ||
          'Could not generate audio.',

        type: 'error'

      });

    }

  };


  // ==================================================
  // NO APPROVED MESSAGE
  // ==================================================

  if (!approvedMessage) {

    return (

      <AppLayout>

        <div className="space-y-6">

          <div>

            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">

              <Globe className="w-6 h-6 text-blue-600 dark:text-blue-400" />

              Translation Center

            </h1>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">

              Translate approved communication into regional languages.

            </p>

          </div>


          <div className="p-6 rounded-3xl bg-yellow-500/10 border border-yellow-500/20">

            <div className="flex items-center gap-3">

              <AlertTriangle className="w-5 h-5 text-yellow-400" />

              <div>

                <p className="text-sm font-bold text-yellow-400">

                  No Approved Message

                </p>

                <p className="text-xs text-slate-400 mt-1">

                  Please generate and approve a communication
                  from the Human Review page before translating.

                </p>

              </div>

            </div>

          </div>

        </div>

      </AppLayout>

    );

  }


  // ==================================================
  // MAIN UI
  // ==================================================

  return (

    <AppLayout>

      <div className="space-y-6">


        {/* ==================================================
            HEADER
        ================================================== */}

        <div>

          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">

            <Globe className="w-6 h-6 text-blue-600 dark:text-blue-400" />

            Translation Center

          </h1>


          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">

            Translate the approved communication into regional languages.

          </p>

        </div>



        {/* ==================================================
            APPROVED MESSAGE STATUS
        ================================================== */}

        <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/20">

          <div className="flex items-center gap-2">

            <Check className="w-4 h-4 text-green-400" />

            <span className="text-xs font-bold text-green-400">

              Human Review Approved

            </span>

          </div>


          <p className="text-[10px] text-slate-400 mt-1">

            Approved message is ready for multilingual translation.

          </p>

        </div>



        {/* ==================================================
            MAIN CARD
        ================================================== */}

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">


          {/* ==================================================
              LANGUAGE SELECTORS
          ================================================== */}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">


            {/* SOURCE */}

            <div className="w-full sm:w-64">

              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">

                Source Language

              </label>


              <select

                value={sourceLang}

                onChange={(e) => {

                  setSourceLang(e.target.value);

                  setTranslatedText('');

                }}

                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"

              >

                {INDIAN_LANGUAGES.map((language) => (

                  <option
                    key={language.code}
                    value={language.name}
                  >

                    {language.name} ({language.native})

                  </option>

                ))}

              </select>

            </div>



            {/* SWAP */}

            <button

              type="button"

              onClick={handleSwap}

              className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow-sm"

            >

              <ArrowRightLeft className="w-4 h-4" />

            </button>



            {/* TARGET */}

            <div className="w-full sm:w-64">

              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">

                Target Language

              </label>


              <select

                value={targetLang}

                onChange={handleTargetLanguageChange}

                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"

              >

                {INDIAN_LANGUAGES.map((language) => (

                  <option
                    key={language.code}
                    value={language.name}
                  >

                    {language.name} ({language.native})

                  </option>

                ))}

              </select>

            </div>

          </div>



          {/* ==================================================
              SOURCE + OUTPUT
          ================================================== */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


            {/* SOURCE MESSAGE */}

            <div className="space-y-2">

              <div className="flex items-center justify-between">

                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">

                  Approved Message ({sourceLang})

                </span>

                <span className="text-[10px] text-green-400 font-bold">

                  APPROVED

                </span>

              </div>


              <textarea

                rows={10}

                value={sourceText}

                onChange={(e) => {

                  setSourceText(e.target.value);

                  setTranslatedText('');

                }}

                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"

              />


              <button

                type="button"

                disabled={isTranslating}

                onClick={handleTranslate}

                className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-xs shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"

              >

                {isTranslating ? (

                  <>

                    <Loader2 className="w-4 h-4 animate-spin" />

                    Translating Approved Message...

                  </>

                ) : (

                  <>

                    <Sparkles className="w-4 h-4" />

                    Translate Approved Message

                  </>

                )}

              </button>

            </div>



            {/* TRANSLATED OUTPUT */}

            <div className="space-y-2">

              <div className="flex items-center justify-between">

                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">

                  Translated Output ({targetLang})

                </span>

              </div>


              <div className="relative min-h-[250px] p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white text-xs leading-relaxed shadow-inner flex flex-col justify-between">


                <p className="whitespace-pre-wrap text-slate-100">

                  {translatedText ||

                    'Click "Translate Approved Message" to generate the translation.'}

                </p>


                {fallbackUsed && (

                  <div className="mt-4 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex gap-2">

                    <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0" />

                    <p className="text-[10px] text-yellow-300">

                      Translation for {targetLang} is currently unavailable.
                      English fallback is being used.

                    </p>

                  </div>

                )}


                {/* OUTPUT ACTIONS */}

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">


                  <button

                    type="button"

                    onClick={handlePlayTTS}

                    disabled={
                      !translatedText ||
                      isPlayingAudio
                    }

                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-50"

                  >

                    <Volume2

                      className={`w-4 h-4 ${isPlayingAudio
                          ? 'text-cyan-400 animate-pulse'
                          : ''
                        }`}

                    />

                    <span>

                      {isPlayingAudio
                        ? 'Playing...'
                        : 'Audio TTS'}

                    </span>

                  </button>



                  {translatedText && (

                    <button

                      type="button"

                      onClick={handleCopy}

                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"

                    >

                      {copied ? (

                        <Check className="w-4 h-4" />

                      ) : (

                        <Copy className="w-4 h-4" />

                      )}


                      <span>

                        {copied
                          ? 'Copied'
                          : 'Copy'}

                      </span>

                    </button>

                  )}

                </div>

              </div>

            </div>

          </div>



          {/* ==================================================
              SELECTED LANGUAGES
          ================================================== */}

          {selectedLanguages.length > 0 && (

            <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10">

              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">

                Selected Publication Languages

              </p>


              <div className="flex flex-wrap gap-2">

                {selectedLanguages.map((language) => (

                  <button

                    key={language}

                    type="button"

                    onClick={() => {

                      setTargetLang(language);

                      setTranslatedText('');

                      setFallbackUsed(false);

                    }}

                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${targetLang === language
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300'
                      }`}

                  >

                    {language}

                  </button>

                ))}

              </div>

            </div>

          )}

        </div>

      </div>

    </AppLayout>

  );
}