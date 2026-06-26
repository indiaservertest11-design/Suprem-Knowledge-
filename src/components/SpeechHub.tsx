import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Send, Volume2, VolumeX, Sparkles, AlertCircle, Bot, User, Trash2 } from "lucide-react";
import { ChatMessage } from "../types";

interface SpeechHubProps {
  chatHistory: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isGenerating: boolean;
  onClearHistory: () => void;
}

export default function SpeechHub({
  chatHistory,
  onSendMessage,
  isGenerating,
  onClearHistory,
}: SpeechHubProps) {
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speechError, setSpeechError] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize Speech Synthesis
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onstart = () => {
          setIsListening(true);
          setSpeechError(null);
        };

        rec.onresult = (event: any) => {
          let interim = "";
          let final = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += event.results[i][0].transcript;
            } else {
              interim += event.results[i][0].transcript;
            }
          }

          if (final) {
            setInputText((prev) => (prev ? prev + " " + final : final));
            setInterimTranscript("");
          } else {
            setInterimTranscript(interim);
          }
        };

        rec.onerror = (event: any) => {
          console.error("Speech recognition error", event);
          if (event.error !== "no-speech") {
            setSpeechError(`Speech module: ${event.error}`);
          }
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
          setInterimTranscript("");
        };

        recognitionRef.current = rec;
      }
    }
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isGenerating]);

  // Handle Voice Output (TTS) when new model message arrives
  useEffect(() => {
    if (chatHistory.length === 0 || !voiceEnabled || !synthRef.current) return;
    
    const lastMsg = chatHistory[chatHistory.length - 1];
    if (lastMsg.role === "model") {
      // Speak the response, stripping out markdown formatting for natural voice synthesis
      speakText(lastMsg.text);
    }
  }, [chatHistory]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setSpeechError("Speech recognition API is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Cancel active voice output if we start talking
      if (synthRef.current && synthRef.current.speaking) {
        synthRef.current.cancel();
      }
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const speakText = (rawText: string) => {
    if (!synthRef.current) return;

    // Cancel current speaking
    synthRef.current.cancel();

    // Clean markdown formatting to make speech natural
    let cleanText = rawText
      .replace(/\*\*([^*]+)\*\*/g, "$1") // bold
      .replace(/\*([^*]+)\*/g, "$1")     // italics
      .replace(/`([^`]+)`/g, "$1")       // code
      .replace(/#+\s+/g, "")             // headers
      .replace(/-\s+/g, "")              // list bullet
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // link
      .replace(/<\/?[^>]+(>|$)/g, "");   // HTML tags

    // If text is very long, take the first 400 chars for responsive conversational flow
    if (cleanText.length > 400) {
      cleanText = cleanText.substring(0, 400) + "... and more details provided on your console.";
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Choose high-quality voice
    const voices = synthRef.current.getVoices();
    // Prefer Google natural or high-quality English voice if available
    const premiumVoice = voices.find(
      (v) =>
        (v.name.includes("Google") || v.name.includes("Natural")) &&
        v.lang.startsWith("en")
    ) || voices.find((v) => v.lang.startsWith("en"));
    
    if (premiumVoice) {
      utterance.voice = premiumVoice;
    }
    utterance.rate = 1.05; // Slightly faster for high intelligence vibe
    utterance.pitch = 1.0;

    activeUtteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const textToSend = inputText.trim();
    if (!textToSend || isGenerating) return;

    // Stop speaking currently active speech
    stopSpeaking();

    onSendMessage(textToSend);
    setInputText("");
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputText(prompt);
  };

  // Simple and highly styling-compatible inline markdown formatter
  const formatMsgText = (text: string) => {
    // Basic formatting for code, bold, lists
    const lines = text.split("\n");
    let isInsideCode = false;

    return lines.map((line, idx) => {
      // Code blocks toggle
      if (line.startsWith("```")) {
        isInsideCode = !isInsideCode;
        if (!isInsideCode) {
          return null; // Don't show end triple-backticks
        }
        return (
          <div key={idx} className="text-[10px] text-slate-500 font-mono mt-1 mb-0.5 uppercase tracking-wider">
            [Code Block Segment]
          </div>
        );
      }

      if (isInsideCode) {
        return (
          <pre key={idx} className="bg-slate-950 border border-slate-800/80 p-2.5 rounded my-1 font-mono text-xs overflow-x-auto text-cyan-400 max-w-full">
            <code>{line}</code>
          </pre>
        );
      }

      // Inline replacement for strong and inline code
      let formattedLine = line;
      
      // Escape HTML tags to prevent XSS while maintaining clean presentation
      formattedLine = formattedLine
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      // Replace bold tags with a styled span
      const boldRegex = /\*\*([^*]+)\*\*/g;
      const inlineCodeRegex = /`([^`]+)`/g;

      // React element list mapping
      return (
        <p
          key={idx}
          className={`leading-relaxed mb-1.5 text-sm ${
            line.startsWith("-") || line.startsWith("*") ? "pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-emerald-400" : ""
          }`}
          dangerouslySetInnerHTML={{
            __html: formattedLine
              .replace(boldRegex, '<strong class="text-emerald-400 font-semibold">$1</strong>')
              .replace(inlineCodeRegex, '<code class="bg-slate-900 border border-slate-800 text-cyan-400 px-1 py-0.5 rounded font-mono text-xs">$1</code>')
          }}
        />
      );
    });
  };

  // Predefined prompts to showcase the capabilities
  const promptLibrary = [
    "Run deep network security sandbox diagnostics",
    "Analyze the structural integrity of our virtual file system",
    "What commands can I issue in the OS command center?",
    "Simulate a cognitive model sync with Gemini Core systems",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] glass rounded-3xl overflow-hidden shadow-2xl relative">
      {/* Title Bar & Controls */}
      <div className="bg-white/5 border-b border-white/5 p-4 px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-teal-400 animate-pulse" />
          <h2 className="text-xs font-mono tracking-wider text-teal-400 accent-glow uppercase">
            LIVE COGNITIVE CHANNEL
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* TTS Toggle Button */}
          <button
            onClick={() => {
              setVoiceEnabled(!voiceEnabled);
              if (voiceEnabled) stopSpeaking();
            }}
            title={voiceEnabled ? "Mute vocal replies" : "Unmute vocal replies"}
            className={`p-2 rounded-xl transition-all border ${
              voiceEnabled
                ? "bg-teal-500/10 border-teal-500/20 text-teal-400 accent-glow shadow-[0_0_12px_rgba(45,212,191,0.2)]"
                : "bg-white/5 border-white/10 text-gray-500 hover:text-gray-300"
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Clear Button */}
          <button
            onClick={onClearHistory}
            title="Purge chat database logs"
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/30 transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Voice Core Pulse Visualizer */}
      <div className="w-full bg-black/40 border-b border-white/5 py-3 px-6 flex items-center justify-between gap-3 select-none">
        <div className="flex items-center gap-2.5 text-[11px] font-mono text-gray-400">
          <div className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isListening ? "bg-red-400" : isGenerating ? "bg-teal-400" : "bg-purple-400"}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isListening ? "bg-red-500" : isGenerating ? "bg-teal-400" : "bg-purple-400"}`}></span>
          </div>
          <span>
            {isListening
              ? "FEED ACTIVE // CAPTURING SPEECH..."
              : isGenerating
              ? "SUPREM COGNITION ACTIVE // DECRYPTION..."
              : "CHANNEL MONITOR // STANDBY"}
          </span>
        </div>

        {/* Pulsing visualizer bars */}
        <div className="flex items-center gap-1 h-4">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className={`w-0.5 rounded transition-all duration-300 ${
                isListening
                  ? "bg-red-400/90 animate-[pulse_0.4s_ease-in-out_infinite]"
                  : isGenerating
                  ? "bg-teal-400/90 animate-[pulse_0.6s_ease-in-out_infinite]"
                  : "bg-purple-500/20"
              }`}
              style={{
                height: isListening
                  ? `${Math.max(15, Math.floor(Math.random() * 100))}%`
                  : isGenerating
                  ? `${Math.max(15, Math.floor(Math.random() * 100))}%`
                  : "30%",
                animationDelay: `${i * 0.08}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Message Feed Canvas */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-teal-500 to-purple-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(45,212,191,0.2)]">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <p className="text-gray-100 font-semibold font-sans tracking-tight text-base">
                Establish Connection with Suprem Knowledge
              </p>
              <p className="text-xs text-gray-400 font-sans mt-1.5 leading-relaxed">
                An elite, ultra-capable intelligence matrix. Initiate dynamic voice synthesis with the mic or type command queries below.
              </p>
            </div>

            {/* Hint Box */}
            <div className="text-[11px] font-mono text-teal-400 bg-teal-500/5 border border-teal-500/20 p-3 rounded-xl w-full text-left leading-relaxed">
              ⚡ <span className="font-bold text-gray-300">VFS OS DIRECTORY SYNCED:</span> Toggle speech feedback on top to receive real-time, highly stylized voice diagnostics.
            </div>
          </div>
        ) : (
          chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-4xl ${
                msg.role === "user" ? "justify-end ml-auto" : "justify-start mr-auto"
              }`}
            >
              {msg.role === "model" && (
                <div className="w-8 h-8 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 self-start mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-4 px-5 rounded-2xl shadow-lg border relative group transition-all duration-300 ${
                  msg.role === "user"
                    ? "bg-teal-600 border-teal-400/30 text-white rounded-br-none hover:border-teal-400/50"
                    : "bg-white/5 border-white/10 text-gray-200 rounded-bl-none hover:border-white/15"
                }`}
              >
                {/* Meta details */}
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-mono uppercase tracking-wider ${
                    msg.role === "user" ? "text-teal-200" : "text-teal-400 font-semibold"
                  }`}>
                    {msg.role === "user" ? "INTELLIGENT_USER" : "SUPREM_KNOWLEDGE_CORE"}
                  </span>
                  <span className="text-[9px] text-gray-500 font-mono">
                    {msg.timestamp}
                  </span>
                </div>

                {/* Body Text */}
                <div className="text-gray-300 font-sans select-text">
                  {formatMsgText(msg.text)}
                </div>
              </div>

              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-teal-600/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 self-start mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {isGenerating && (
          <div className="flex gap-3 justify-start mr-auto animate-pulse">
            <div className="w-8 h-8 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 self-start">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 rounded-bl-none shadow-lg max-w-sm">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
                <span className="text-[10px] font-mono text-teal-400 tracking-wider uppercase">
                  Decoding Neural Nodes...
                </span>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Speech transcript overlay */}
      {(isListening || interimTranscript) && (
        <div className="bg-black/80 border-t border-red-500/20 p-3 px-6 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-ping"></div>
          <p className="text-xs text-red-400/90 font-mono truncate">
            <span className="font-bold">TRANSCRIPTION FEED:</span> {interimTranscript || "Listening to speech parameters..."}
          </p>
        </div>
      )}

      {/* Error display */}
      {speechError && (
        <div className="bg-red-950/20 border-t border-red-500/20 p-3 px-6 flex items-center gap-2 text-red-400 font-sans text-xs">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Input controls & Prompt Library */}
      <div className="bg-[#0c0c0e]/80 border-t border-white/5 p-4 md:p-6 space-y-4">
        {/* Suggestion prompt chips */}
        {chatHistory.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {promptLibrary.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickPrompt(p)}
                className="text-[11px] font-sans text-gray-300 hover:text-teal-300 bg-white/5 border border-white/10 hover:border-teal-500/30 px-3.5 py-2 rounded-xl transition-all text-left truncate max-w-full"
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Primary Input form */}
        <form onSubmit={handleSubmit} className="flex gap-3 relative">
          {/* Microphone button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`px-4 rounded-xl transition-all flex items-center justify-center gap-2 border font-mono text-xs font-bold ${
              isListening
                ? "bg-red-500/15 border-red-500/30 text-red-400 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                : "bg-white/5 border-white/10 text-teal-400 hover:text-teal-300 hover:bg-white/10 hover:border-teal-500/20"
            }`}
            title="Toggle speech capturing input"
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4" />
                <span className="hidden sm:inline">STOP</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span className="hidden sm:inline">CAPTURE SPEECH</span>
              </>
            )}
          </button>

          {/* Text entry field */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? "Listening... Speak now..." : "Issue commands or chat directly with Suprem..."}
            className="flex-1 bg-white/5 border border-white/10 focus:border-teal-500/40 rounded-xl p-3 px-5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all focus:ring-1 focus:ring-teal-500/20"
            disabled={isGenerating}
          />

          {/* Submit button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isGenerating}
            className={`p-3 px-5 rounded-xl flex items-center justify-center transition-all ${
              inputText.trim() && !isGenerating
                ? "bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold hover:shadow-[0_0_15px_rgba(45,212,191,0.4)]"
                : "bg-white/5 border border-white/10 text-gray-600 cursor-not-allowed"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
