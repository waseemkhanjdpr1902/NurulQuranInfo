"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Book, Filter, Bookmark, Share2, Loader2, AlertCircle } from "lucide-react";
import HadithCard from "@/components/HadithCard/HadithCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Hadith {
  collection: string;
  number: string;
  text: string;
  narrator?: string;
  grade?: string;
  language?: "en" | "ur";
}

const collections = [
  { id: "eng-bukhari", name: "Sahih Bukhari" },
  { id: "eng-muslim", name: "Sahih Muslim" },
  { id: "eng-abudawud", name: "Sunan Abu Dawud" },
  { id: "eng-tirmidhi", name: "Sunan al-Tirmidhi" },
  { id: "eng-nasai", name: "Sunan an-Nasa'i" },
  { id: "eng-ibnmajah", name: "Sunan Ibn Majah" },
];

export default function HadithPage() {
  const [visibleCount, setVisibleCount] = useState(20);
  const [search, setSearch] = useState("");
  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCollection, setSelectedCollection] = useState("eng-bukhari");
  const [hadithLanguage, setHadithLanguage] = useState<"en" | "ur">("en");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceChoice, setVoiceChoice] = useState("");

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener("voiceschanged", update);
    return () => synth.removeEventListener("voiceschanged", update);
  }, []);

  useEffect(() => {
    try { setVoiceChoice(localStorage.getItem(`nurulquran.hadith.voice.${hadithLanguage}`) || ""); }
    catch { setVoiceChoice(""); }
  }, [hadithLanguage]);
  const languageVoices = voices.filter(voice => voice.lang.toLowerCase().split(/[-_]/)[0] === hadithLanguage);


  useEffect(() => {
    const controller = new AbortController();
    setVisibleCount(20);
    setHadiths([]);
    const fetchHadiths = async () => {
      setLoading(true);
      setError(null);
      try {
        const edition = selectedCollection.replace(/^eng-/, hadithLanguage === "ur" ? "urd-" : "eng-");
        const res = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${edition}.json`, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]) });
        if (!res.ok) throw new Error("Failed to fetch Hadith data");
        const data = await res.json();
        
        // The API structure varies slightly, but usually it's data.hadiths
        const fetchedHadiths = data.hadiths.map((h: any) => ({
          collection: collections.find(c => c.id === selectedCollection)?.name || "Unknown",
          number: h.hadithnumber || h.number || "0",
          text: h.text,
          language: hadithLanguage,
          grade: h.grades?.map((g: {name: string; grade: string}) => `${g.name}: ${g.grade}`).join(" · ") || undefined,
        }));
        
        if (!controller.signal.aborted) setHadiths(fetchedHadiths);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setError("Unable to load Hadith collection. Please try again later.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchHadiths();
    return () => controller.abort();
  }, [selectedCollection, hadithLanguage]);

  const filteredHadiths = hadiths.filter(h => 
    h.text.toLowerCase().includes(search.toLowerCase()) ||
    String(h.number).includes(search.trim())
  );

  return (
    <main className="min-h-screen bg-ink">
      <Navbar />
      
      <div className="pt-40 pb-24 px-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-24">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-gold font-medium tracking-[0.4em] uppercase text-xs mb-6 block"
          >
            Prophetic Wisdom
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-8xl font-display text-parchment mb-8 leading-tight"
          >
            Hadith <span className="text-gold italic">Library</span>
          </motion.h1>
          <p className="text-parchment/40 text-lg max-w-2xl mx-auto leading-relaxed font-light">
            Explore authentic traditions and sayings of the Prophet Muhammad (ﷺ) 
            from the major collections of Hadith.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3" role="group" aria-label="Hadith language">
          <span className="text-parchment font-semibold">Hadith language / حدیث کی زبان</span>
          {([ ["en", "English"], ["ur", "اردو"] ] as const).map(([language, label]) => (
            <button key={language} type="button" lang={language} aria-pressed={hadithLanguage === language}
              onClick={() => { setHadithLanguage(language); setSearch(""); }}
              className={`min-h-11 rounded-xl border px-5 font-semibold ${hadithLanguage === language ? "border-gold bg-gold text-ink" : "border-gold/40 text-parchment"}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="mb-8 rounded-2xl border border-gold/30 p-4 text-parchment">
          <label htmlFor="hadith-voice" className="block font-semibold">Hadith audio voice</label>
          <select id="hadith-voice" value={languageVoices.some(voice => voice.voiceURI === voiceChoice) ? voiceChoice : ""}
            onChange={event => { const value = event.target.value; setVoiceChoice(value); try { localStorage.setItem(`nurulquran.hadith.voice.${hadithLanguage}`, value); } catch {} }}
            className="mt-2 min-h-11 max-w-full rounded-xl bg-[#173c34] px-3 text-white">
            <option value="">Device default</option>
            {languageVoices.map(voice => <option key={`${voice.voiceURI}-${voice.name}`} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>)}
          </select>
          <p className="mt-2 text-sm text-parchment/70">Choose an available voice and listen to a Hadith to hear it. Male and female voices depend on your device; install additional text-to-speech voices in your phone settings if available.</p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-6 mb-16">
          <div className="relative flex-1">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-parchment/20" size={20} />
            <input 
              type="text" 
              placeholder="Search within this collection..."
              value={search}
              aria-label="Search hadith collection"
              onChange={(e) => {setSearch(e.target.value); setVisibleCount(20);}}
              className="w-full pl-16 pr-6 py-5 glass rounded-[32px] text-parchment placeholder:text-parchment/20 focus:outline-none focus:border-gold/50 transition-colors shadow-2xl"
            />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 md:pb-0 no-scrollbar">
            {collections.map((col) => (
              <button 
                key={col.id}
                onClick={() => setSelectedCollection(col.id)}
                className={`px-6 py-4 rounded-[24px] text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
                  selectedCollection === col.id 
                    ? "gold-gradient text-ink" 
                    : "glass text-parchment/60 hover:text-gold hover:bg-white/10"
                }`}
              >
                {col.name}
              </button>
            ))}
          </div>
        </div>

        {/* Hadith Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6">
            <Loader2 className="text-gold animate-spin" size={48} />
            <p className="text-parchment/40 font-display text-xl">Fetching wisdom...</p>
          </div>
        ) : error ? (
          <div className="glass p-12 rounded-[40px] border-red-500/10 text-center">
            <AlertCircle className="text-red-500 mx-auto mb-6" size={48} />
            <p className="text-parchment/60 text-lg mb-8">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-4 gold-gradient text-ink font-bold rounded-full"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredHadiths.slice(0, visibleCount).map((hadith, i) => (
                <motion.div
                  key={`${hadithLanguage}-${hadith.collection}-${hadith.number}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: Math.min(i, 5) * 0.03 }}
                >
                  <HadithCard hadith={hadith} voiceURI={voiceChoice} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {!loading && !error && filteredHadiths.length > visibleCount && <div className="mt-8 text-center"><p role="status" className="mb-4">Showing {Math.min(visibleCount, filteredHadiths.length)} of {filteredHadiths.length} matching hadiths</p><button className="min-h-11 rounded-xl bg-gold px-6 text-ink" onClick={() => setVisibleCount(n => n + 20)}>Load more hadiths</button></div>}
        {!loading && !error && filteredHadiths.length === 0 && (
          <div className="text-center py-32">
            <p className="text-parchment/20 text-2xl font-display italic">No Hadith found matching your search.</p>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
