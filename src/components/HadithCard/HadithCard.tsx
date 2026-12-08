"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Book, Bookmark, Share2, Sparkles, Loader2, ChevronRight, X, Volume2, Square } from "lucide-react";
import Link from "next/link";

let activeSpeech: SpeechSynthesisUtterance | null = null;

interface HadithCardProps {
  hadith: {
    collection: string;
    number: string;
    text: string;
    narrator?: string;
    grade?: string;
    language?: "en" | "ur";
  };
  onSave?: () => void;
  voiceURI?: string;
}

export default function HadithCard({ hadith, onSave, voiceURI }: HadithCardProps) {
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speechRequest = useRef(0);
  const [loadingVoice, setLoadingVoice] = useState(false);
  useEffect(() => () => {
    speechRequest.current += 1;
    if (speechRef.current && speechRef.current === activeSpeech && "speechSynthesis" in window) { activeSpeech = null; window.speechSynthesis.cancel(); }
    speechRef.current = null;
  }, [hadith.text, hadith.language]);

  const toggleSpeech = async () => {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setNotice("Spoken audio is not supported on this device.");
      return;
    }
    if (loadingVoice) { speechRequest.current += 1; setLoadingVoice(false); return; }
    if (speechRef.current) {
      if (speechRef.current === activeSpeech) { activeSpeech = null; window.speechSynthesis.cancel(); }
      speechRef.current = null;
      setSpeaking(false);
      return;
    }
    const language = hadith.language || "en";
    const request = ++speechRequest.current;
    setLoadingVoice(true);
    setNotice("Checking available voices…");
    const fallbackVoice = await findSpeechVoice(window.speechSynthesis, language);
    const voice = (voiceURI && window.speechSynthesis.getVoices().find(item => item.voiceURI === voiceURI && item.lang.toLowerCase().split(/[-_]/)[0] === language)) || fallbackVoice;
    if (request !== speechRequest.current) return;
    setLoadingVoice(false);
    if (!voice) {
      setNotice(`No ${language === "ur" ? "Urdu" : "English"} voice was found. In your phone settings, open Text-to-speech output and install a ${language === "ur" ? "Urdu" : "English"} voice, then reopen this page.`);
      return;
    }
    // Stop any previous hadith before reading this one.
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(hadith.text);
    speechRef.current = utterance;
    activeSpeech = utterance;
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.onend = () => { if (speechRef.current === utterance) { speechRef.current = null; if (activeSpeech === utterance) activeSpeech = null; setSpeaking(false); } };
    utterance.onerror = () => { if (speechRef.current === utterance) { speechRef.current = null; if (activeSpeech === utterance) activeSpeech = null; setSpeaking(false); setNotice("Could not play spoken audio. Please try again."); } };
    setNotice("");
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };
  const key = `nurulquran.hadith.${hadith.collection}.${hadith.number}`;
  useEffect(() => { try { setSaved(localStorage.getItem(key) !== null); } catch {} }, [key]);
  const save = () => {
    try { if (saved) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(hadith)); setSaved(!saved); setNotice(saved ? "Removed from saved hadiths." : "Hadith saved on this device."); onSave?.(); }
    catch { setNotice("Device storage is unavailable."); }
  };
  const [showAiContext, setShowAiContext] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const shareHadith = async () => {
    const text = `${hadith.text} — ${hadith.collection} ${hadith.number}`;
    if (navigator.share) {
      await navigator.share({ title: "Hadith", text }).catch(() => undefined);
    } else {
      try { await navigator.clipboard.writeText(text); setNotice("Hadith copied."); } catch { setNotice("Copy is unavailable. Select the hadith text to copy it."); }
    }
  };

  const fetchAiContext = async () => {
    if (aiInsight) {
      setShowAiContext(true);
      return;
    }
    
    setLoadingAi(true);
    setShowAiContext(true);
    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent: "hadith",
          messages: [{ role: "user", content: `Hadith: "${hadith.text}". Source: ${hadith.collection} ${hadith.number}. Explain related Quranic themes and cite verses only when confident.` }],
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Insight unavailable");
      setAiInsight(data.text || "Insight unavailable.");
    } catch (error) {
      console.error("AI Context Error:", error);
      setAiInsight("Unable to load spiritual context at this time. Please check your connectivity.");
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass p-8 md:p-10 rounded-[40px] border-white/5 hover:border-gold/20 transition-all group bg-gradient-to-br from-white/[0.02] to-transparent h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center text-gold shadow-lg shadow-gold/5 group-hover:scale-110 transition-transform">
            <Book size={24} />
          </div>
          <div>
            <h4 className="text-parchment font-bold text-sm uppercase tracking-widest">{hadith.collection}</h4>
            <p className="text-gold/60 text-[10px] uppercase tracking-[0.2em] font-bold">Hadith #{hadith.number}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            aria-label={saved ? "Unsave hadith" : "Save hadith"}
            aria-pressed={saved}
            onClick={save}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-parchment/30 hover:text-gold hover:bg-gold/10 transition-all"
          >
            <Bookmark size={18} />
          </button>
          <button onClick={shareHadith} aria-label="Share hadith" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-parchment/30 hover:text-gold hover:bg-gold/10 transition-all">
            <Share2 size={18} />
          </button>
        </div>
      </div>

      <button type="button" onClick={toggleSpeech} aria-label={speaking || loadingVoice ? "Stop hadith audio" : "Listen to hadith"} className="mb-4 flex min-h-11 items-center gap-2 self-start rounded-xl border border-gold/40 px-4 text-sm text-gold">
        {speaking || loadingVoice ? <Square size={16} /> : <Volume2 size={18} />}
        {loadingVoice ? "Cancel voice search" : speaking ? "Stop audio" : `Listen in ${hadith.language === "ur" ? "Urdu" : "English"}`}
      </button>
      <p className="mb-3 text-xs text-parchment/60">Spoken by your device’s text-to-speech voice.</p>
      <p role="status" className="text-sm text-gold">{notice}</p>
      <div className="space-y-6 flex-grow">
        {hadith.narrator && (
          <p className="text-gold/80 font-medium text-sm italic border-l-2 border-gold/20 pl-4">
            Narrated by {hadith.narrator}:
          </p>
        )}
        <p lang={hadith.language || "en"} dir={hadith.language === "ur" ? "rtl" : "ltr"} className={`text-parchment/70 leading-relaxed text-lg font-light selection:bg-gold/30 ${hadith.language === "ur" ? "text-right" : ""}`}>
          &quot;{hadith.text}&quot;
        </p>
      </div>

      <div className="mt-10 pt-8 border-t border-white/5 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <span className="text-xs text-parchment/70">{hadith.grade || "Check the collection source for grading"}</span>
          <button 
            onClick={fetchAiContext}
            className={`px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${showAiContext ? 'bg-gold text-ink' : 'glass text-gold/60 hover:text-gold'}`}
          >
            {loadingAi ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} 
            Study with Quran
          </button>
        </div>

        <AnimatePresence>
          {showAiContext && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: 10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: 10 }}
              className="overflow-hidden"
            >
              <div className="p-8 rounded-[32px] bg-gold/5 border border-gold/10 mt-2 relative">
                <button 
                  onClick={() => setShowAiContext(false)}
                  className="absolute top-4 right-4 text-parchment/20 hover:text-gold transition-colors"
                >
                  <X size={16} />
                </button>
                
                {loadingAi ? (
                  <div className="flex flex-col items-center justify-center py-8 gap-4">
                    <Loader2 size={24} className="text-gold animate-spin" />
                    <p className="text-parchment/30 text-[10px] uppercase tracking-[0.3em] font-bold animate-pulse">Mapping Quranic Connections...</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 text-gold">
                       <Sparkles size={16} />
                       <span className="text-[10px] uppercase tracking-widest font-bold">Spiritual Context</span>
                    </div>
                    <div className="prose prose-invert prose-gold max-w-none text-sm text-parchment/60 leading-relaxed whitespace-pre-wrap font-light italic">
                      {aiInsight}
                    </div>
                    <div className="pt-6 border-t border-white/5">
                      <Link href="/quran" className="flex items-center gap-2 text-gold text-[10px] font-bold uppercase tracking-widest hover:underline group/link">
                        Open Digital Quran to Ponder <ChevronRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// Some browsers populate the voice list asynchronously after the page loads.
export function findSpeechVoice(synth: SpeechSynthesis, language: string): Promise<SpeechSynthesisVoice | undefined> {
  const find = () => synth.getVoices().find(voice => voice.lang.toLowerCase().split(/[-_]/)[0] === language);
  const available = find();
  if (available) return Promise.resolve(available);
  return new Promise(resolve => {
    let timer: ReturnType<typeof setTimeout>;
    const finish = (voice?: SpeechSynthesisVoice) => {
      clearTimeout(timer);
      synth.removeEventListener("voiceschanged", check);
      resolve(voice);
    };
    const check = () => { const voice = find(); if (voice) finish(voice); };
    synth.addEventListener("voiceschanged", check);
    timer = setTimeout(() => finish(find()), 2500);
    check();
  });
}
