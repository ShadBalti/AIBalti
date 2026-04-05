'use client';

import React, { useState, useEffect } from 'react';
import { Search, Book, Volume2, Loader2, Info, Edit2, X, CheckCircle2 } from 'lucide-react';
import { baltiDictionary, DictionaryEntry } from '@/lib/balti-dictionary';
import { GoogleGenAI, Type, Modality } from '@google/genai';

export default function DictionaryApp() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DictionaryEntry[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [aiFallbackResult, setAiFallbackResult] = useState<DictionaryEntry | null>(null);
  const [error, setError] = useState('');

  // Initial load: show some random words
  useEffect(() => {
    setResults(baltiDictionary.slice(0, 5));
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults(baltiDictionary.slice(0, 5));
      setAiFallbackResult(null);
      return;
    }

    setIsSearching(true);
    setError('');
    setAiFallbackResult(null);

    const lowerQuery = query.toLowerCase();
    
    // 1. Search local dictionary
    const localResults = baltiDictionary.filter(
      (entry) =>
        entry.english.toLowerCase().includes(lowerQuery) ||
        entry.baltiRoman.toLowerCase().includes(lowerQuery) ||
        entry.baltiArabic.includes(query)
    );

    setResults(localResults);

    // 2. If no local results, use Gemini AI fallback
    if (localResults.length === 0) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY as string });
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Provide a dictionary definition for the word "${query}" in the context of the Balti language (a Tibetic language spoken in Gilgit-Baltistan and Kargil). If the word is English, provide its Balti translation. If the word is Balti (in Roman or Arabic script), provide its English translation.
          
          Also provide a confidenceScore between 1 and 100 indicating how certain you are of this translation.
          
          Return the response in JSON format matching this schema:
          {
            "baltiArabic": "The word in Balti Arabic/Persian script",
            "baltiRoman": "The word in Balti Roman script",
            "english": "The English meaning",
            "partOfSpeech": "noun, verb, adjective, etc.",
            "exampleBalti": "An example sentence in Balti (Roman or Arabic)",
            "exampleEnglish": "The English translation of the example sentence",
            "confidenceScore": 95
          }
          
          If the word is completely unrecognized or invalid, return an empty object or best guess with a low confidence score.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                baltiArabic: { type: Type.STRING },
                baltiRoman: { type: Type.STRING },
                english: { type: Type.STRING },
                partOfSpeech: { type: Type.STRING },
                exampleBalti: { type: Type.STRING },
                exampleEnglish: { type: Type.STRING },
                confidenceScore: { type: Type.NUMBER },
              },
              required: ['baltiArabic', 'baltiRoman', 'english', 'partOfSpeech', 'confidenceScore'],
            },
          },
        });

        const text = response.text;
        if (text) {
          const definition = JSON.parse(text);
          if (definition.baltiArabic && definition.english) {
            setAiFallbackResult({
              id: 'ai-' + Date.now(),
              ...definition,
            });
          } else {
             setError(`Could not find a definition for "${query}".`);
          }
        } else {
          setError(`Could not find a definition for "${query}".`);
        }
      } catch (err) {
        console.error('AI fallback error:', err);
        setError('Failed to search the extended dictionary. Please try again.');
      }
    }

    setIsSearching(false);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-slate-800 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-indigo-900 text-white py-12 px-6 sm:px-12 rounded-b-[2.5rem] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           {/* Subtle pattern background */}
           <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M0 40L40 0H20L0 20M40 40V20L20 40" fill="none" stroke="currentColor" strokeWidth="2"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#pattern)"/>
            </svg>
        </div>
        
        <div className="max-w-3xl mx-auto relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <Book className="w-8 h-8 text-indigo-300" />
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Balti Dictionary</h1>
          </div>
          <p className="text-indigo-200 text-lg mb-8 max-w-xl">
            Search for words in English, Balti Roman, or Balti Arabic script.
          </p>

          <form onSubmit={handleSearch} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-indigo-400 group-focus-within:text-indigo-600 transition-colors" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search e.g., 'Water', 'Chhu', or 'چھو'"
              className="block w-full pl-12 pr-4 py-4 rounded-2xl border-0 ring-4 ring-indigo-900/20 focus:ring-indigo-400 bg-white text-slate-900 text-lg shadow-xl outline-none transition-all placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="absolute inset-y-2 right-2 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
            </button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 py-12">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-start gap-3 mb-8 border border-red-100">
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        <div className="space-y-6">
          {results.map((entry) => (
            <DictionaryCard key={entry.id} entry={entry} query={query} />
          ))}

          {aiFallbackResult && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full w-fit">
                <Info className="w-4 h-4" />
                AI Generated Result
              </div>
              
              {aiFallbackResult.confidenceScore !== undefined && aiFallbackResult.confidenceScore < 70 && (
                <div className="bg-amber-50 text-amber-800 p-4 rounded-xl flex items-start gap-3 border border-amber-200">
                  <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
                  <div>
                    <p className="font-semibold">Low Confidence Translation</p>
                    <p className="text-sm mt-1">
                      The AI is not entirely certain about this translation (Confidence: {aiFallbackResult.confidenceScore}%). 
                      Please verify with a native speaker or other resources.
                    </p>
                  </div>
                </div>
              )}

              <DictionaryCard entry={aiFallbackResult} query={query} />
            </div>
          )}

          {!isSearching && results.length === 0 && !aiFallbackResult && !error && (
            <div className="text-center py-20 text-slate-500">
              <Search className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <p className="text-lg">No results found in the local dictionary.</p>
              <p className="text-sm mt-1">Try another word to search using AI.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function HighlightedText({ text, highlight }: { text: string; highlight: string }) {
  if (!highlight.trim()) {
    return <>{text}</>;
  }

  // Escape regex special characters from highlight string
  const escapedHighlight = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedHighlight})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <span key={i} className="bg-yellow-200 text-yellow-900 rounded px-0.5">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function FeedbackModal({ entry, onClose }: { entry: DictionaryEntry; onClose: () => void }) {
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">Suggest an Edit</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {isSuccess ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h4 className="text-xl font-medium text-slate-800 mb-2">Thank You!</h4>
            <p className="text-slate-600">Your feedback has been submitted successfully and will be reviewed by our team.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <p className="text-sm text-slate-500 mb-4">
                Found an error or have a better translation for <strong className="text-slate-800">{entry.english}</strong> ({entry.baltiRoman})? Let us know!
              </p>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Describe your suggested edit or correction here..."
                className="w-full h-32 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                required
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-medium rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !feedback.trim()}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function DictionaryCard({ entry, query }: { entry: DictionaryEntry; query: string }) {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState('');

  const handlePlayAudio = async () => {
    if (isAudioLoading || isPlaying) return;
    
    setIsAudioLoading(true);
    setAudioError('');
    
    // Create AudioContext synchronously during the user interaction
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = new AudioContextClass();
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: entry.baltiRoman }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p: any) => p.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;
      
      if (base64Audio) {
        setIsAudioLoading(false);
        setIsPlaying(true);
        
        const binaryString = atob(base64Audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const int16Array = new Int16Array(bytes.buffer);
        const float32Array = new Float32Array(int16Array.length);
        for (let i = 0; i < int16Array.length; i++) {
          float32Array[i] = int16Array[i] / 32768.0;
        }
        
        const audioBuffer = audioContext.createBuffer(1, float32Array.length, 24000);
        audioBuffer.getChannelData(0).set(float32Array);
        
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        
        source.onended = () => {
          setIsPlaying(false);
          audioContext.close();
        };
        
        source.start();
      } else {
        throw new Error("No audio data received");
      }
    } catch (err) {
      console.error("TTS Error:", err);
      setAudioError('Audio unavailable');
      setIsAudioLoading(false);
      setIsPlaying(false);
      audioContext.close();
      setTimeout(() => setAudioError(''), 3000);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow group relative">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-2 font-arabic" dir="rtl">
              {entry.baltiArabic}
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xl text-indigo-600 font-medium">
                <HighlightedText text={entry.baltiRoman} highlight={query} />
              </span>
              <div className="relative flex items-center">
                <button 
                  onClick={handlePlayAudio}
                  disabled={isAudioLoading || isPlaying}
                  className={`p-1.5 rounded-full transition-colors ${
                    isPlaying 
                      ? 'text-indigo-600 bg-indigo-100' 
                      : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                  }`} 
                  title="Listen to pronunciation"
                >
                  {isAudioLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                  ) : (
                    <Volume2 className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
                  )}
                </button>
                {audioError && (
                  <span className="absolute left-full ml-2 text-xs text-red-500 whitespace-nowrap animate-in fade-in">
                    {audioError}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="shrink-0 flex flex-col sm:items-end gap-2">
            <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-sm font-medium rounded-full capitalize">
              {entry.partOfSpeech}
            </span>
            <button 
              onClick={() => setIsFeedbackOpen(true)}
              className="text-xs flex items-center gap-1 text-slate-400 hover:text-indigo-600 transition-colors mt-1"
            >
              <Edit2 className="w-3 h-3" />
              Suggest Edit
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">English Meaning</h3>
            <p className="text-xl text-slate-800">
              <HighlightedText text={entry.english} highlight={query} />
            </p>
          </div>

          {(entry.exampleBalti || entry.exampleEnglish) && (
            <div className="pt-4 border-t border-slate-100 mt-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Example</h3>
              {entry.exampleBalti && (
                <p className="text-lg text-slate-700 mb-1 font-arabic" dir="rtl">{entry.exampleBalti}</p>
              )}
              {entry.exampleEnglish && (
                <p className="text-slate-600 italic">{entry.exampleEnglish}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {isFeedbackOpen && (
        <FeedbackModal entry={entry} onClose={() => setIsFeedbackOpen(false)} />
      )}
    </>
  );
}
