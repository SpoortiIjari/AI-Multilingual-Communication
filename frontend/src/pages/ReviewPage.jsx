import React, { useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import {
    CheckCircle,
    XCircle,
    Edit3,
    Languages,
    Sparkles,
    ArrowRight
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function ReviewPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const initialMessage =
        location.state?.message ||
        `Heavy rainfall is expected tomorrow in several areas.

Please avoid flooded roads and low-lying areas.

Stay indoors whenever possible and keep your mobile phones charged.

Follow instructions from local authorities and stay safe.`;

    const [message, setMessage] = useState(initialMessage);
    const [isEditing, setIsEditing] = useState(false);
    const [status, setStatus] = useState('pending');

    const [languages, setLanguages] = useState([
        'Hindi',
        'Kannada',
        'Telugu',
        'Tamil',
        'Malayalam'
    ]);

    const [selectedLanguages, setSelectedLanguages] = useState([
        'Hindi',
        'Kannada'
    ]);

    const toggleLanguage = (language) => {
        setSelectedLanguages((previous) =>
            previous.includes(language)
                ? previous.filter((item) => item !== language)
                : [...previous, language]
        );
    };

    const handleApprove = () => {
        if (!message.trim()) return;

        setStatus('approved');
        setIsEditing(false);
    };

    const handleReject = () => {
        setStatus('rejected');
    };

    const handleContinue = () => {
        navigate('/translation', {
            state: {
                approvedMessage: message,
                selectedLanguages,
                messageType: location.state?.messageType || 'announcement',
                audience: location.state?.audience || 'General Public',
                tone: location.state?.tone || 'Informative'
            }
        });
    };

    return (
        <AppLayout>
            <div className="space-y-6">

                {/* Header */}
                <div>
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-cyan-400" />

                        <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                            Communication Review
                        </h1>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Review and approve AI-generated communication before publication.
                    </p>
                </div>

                {/* Review Card */}
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">

                    {/* Status */}
                    <div className="flex items-center justify-between mb-5">

                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Draft Status
                            </p>

                            <div className="mt-1">
                                {status === 'pending' && (
                                    <span className="inline-flex px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400 text-xs font-bold">
                                        Pending Review
                                    </span>
                                )}

                                {status === 'approved' && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-xs font-bold">
                                        <CheckCircle className="w-3 h-3" />
                                        Approved
                                    </span>
                                )}

                                {status === 'rejected' && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-bold">
                                        <XCircle className="w-3 h-3" />
                                        Rejected
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="text-xs text-slate-400">
                            Human Review Required
                        </div>
                    </div>

                    {/* Draft */}
                    <div className="space-y-3">

                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                                AI Generated Draft
                            </h2>

                            <button
                                type="button"
                                onClick={() => setIsEditing(!isEditing)}
                                disabled={status === 'rejected'}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all text-xs font-bold"
                            >
                                <Edit3 className="w-4 h-4" />

                                {isEditing ? 'Finish Editing' : 'Edit Draft'}
                            </button>
                        </div>

                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            readOnly={!isEditing}
                            rows={12}
                            className={`w-full p-5 rounded-2xl border text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${isEditing
                                ? 'bg-slate-950 border-blue-500 text-white'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white'
                                }`}
                        />

                    </div>

                    {/* Actions */}
                    {status === 'pending' && (
                        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-5">

                            <button
                                type="button"
                                onClick={handleReject}
                                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all text-xs font-bold"
                            >
                                <XCircle className="w-4 h-4" />
                                Reject
                            </button>

                            <button
                                type="button"
                                onClick={handleApprove}
                                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold text-xs shadow-lg"
                            >
                                <CheckCircle className="w-4 h-4" />
                                Approve & Continue
                            </button>

                        </div>
                    )}

                </div>

                {/* Translation Section */}
                {status === 'approved' && (
                    <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">

                        <div className="flex items-center gap-2 mb-2">

                            <Languages className="w-5 h-5 text-cyan-400" />

                            <h2 className="text-lg font-black text-slate-900 dark:text-white">
                                Select Translation Languages
                            </h2>

                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
                            Choose the languages in which the approved message should be published.
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">

                            {languages.map((language) => {
                                const selected = selectedLanguages.includes(language);

                                return (
                                    <button
                                        key={language}
                                        type="button"
                                        onClick={() => toggleLanguage(language)}
                                        className={`p-3 rounded-xl border text-xs font-bold transition-all ${selected
                                            ? 'bg-blue-600 border-blue-500 text-white'
                                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500'
                                            }`}
                                    >
                                        {language}
                                    </button>
                                );
                            })}

                        </div>

                        <button
                            type="button"
                            onClick={handleContinue}
                            disabled={selectedLanguages.length === 0}
                            className="mt-6 w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-40"
                        >
                            Translate Approved Message
                            <ArrowRight className="w-4 h-4" />
                        </button>

                    </div>
                )}

            </div>
        </AppLayout>
    );
}