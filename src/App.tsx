import React, { useState } from "react";
import Header from "./components/Header";
import SpeechHub from "./components/SpeechHub";
import VisionFeed from "./components/VisionFeed";
import AgencyTerminal from "./components/AgencyTerminal";
import { ChatMessage, VirtualFile } from "./types";
import { MessageSquare, Eye, Terminal as TerminalIcon } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"chat" | "vision" | "agency">("chat");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Shared Virtual File System state
  const [virtualFiles, setVirtualFiles] = useState<VirtualFile[]>([
    { name: "system_daemon.sh", type: "file", size: "4.2 KB", createdAt: "2026-06-26 08:30:00" },
    { name: "core_engine.cpp", type: "file", size: "128 KB", createdAt: "2026-06-26 08:30:05" },
    { name: "logs_security.log", type: "file", size: "12 KB", createdAt: "2026-06-26 08:30:10" },
    { name: "credentials_encrypted.json", type: "file", size: "1.8 KB", createdAt: "2026-06-26 08:30:15" },
    { name: "sandbox_environment", type: "directory", createdAt: "2026-06-26 08:30:20" },
  ]);

  // Shared Audio states
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);

  // File action callbacks
  const handleAddFile = (name: string, type: "file" | "directory") => {
    const size = type === "file" ? `${(Math.random() * 5 + 1).toFixed(1)} KB` : undefined;
    const newFile: VirtualFile = {
      name,
      type,
      size,
      createdAt: new Date().toISOString().replace("T", " ").substring(0, 19),
    };
    setVirtualFiles((prev) => [newFile, ...prev]);
  };

  const handleRemoveFile = (name: string) => {
    setVirtualFiles((prev) => prev.filter((f) => f.name !== name));
  };

  // Conversational sending function
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isGenerating) return;

    setIsGenerating(true);
    const timestamp = new Date().toLocaleTimeString();
    
    // Add User message
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      text,
      timestamp,
    };
    
    const updatedHistory = [...chatHistory, userMsg];
    setChatHistory(updatedHistory);

    try {
      // Stream history and query to server-side Gemini
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: chatHistory.slice(-10), // Pass a sliding window of historical context
        }),
      });

      const data = await res.json();
      if (res.ok) {
        const modelMsg: ChatMessage = {
          id: Math.random().toString(),
          role: "model",
          text: data.text || "No output generated.",
          timestamp: new Date().toLocaleTimeString(),
        };
        setChatHistory((prev) => [...prev, modelMsg]);
      } else {
        throw new Error(data.error || "Channel error during transmission.");
      }
    } catch (err: any) {
      console.error("Chat transmission error:", err);
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        role: "model",
        text: `⚡ **TRANSMISSION EXCEPTION:** I encountered an issue interacting with my neural API matrix: \`${err.message}\`. Ensure the server backend is fully operational and configured in your workspace.`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setChatHistory((prev) => [...prev, errorMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  const clearChatHistory = () => {
    setChatHistory([]);
  };

  return (
    <div className="min-h-screen bg-[#040811] text-slate-100 flex flex-col font-sans select-none overflow-x-hidden antialiased">
      {/* Dynamic Header */}
      <Header />

      {/* Primary Workspace container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-4">
        
        {/* Glowing Tab Switcher Row */}
        <div className="bg-[#090d16] border border-slate-800/80 rounded-xl p-1.5 flex items-center gap-1 w-full md:max-w-2xl mx-auto shadow-md">
          {/* Conversational Hub Tab */}
          <button
            onClick={() => setActiveTab("chat")}
            className={`flex-1 py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-wide uppercase transition-all duration-300 ${
              activeTab === "chat"
                ? "bg-slate-900 border border-slate-800 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Speech & Chat Hub</span>
            <span className="sm:hidden">Speech</span>
          </button>

          {/* Vision Perception Tab */}
          <button
            onClick={() => setActiveTab("vision")}
            className={`flex-1 py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-wide uppercase transition-all duration-300 ${
              activeTab === "vision"
                ? "bg-slate-900 border border-slate-800 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Screen Perception</span>
            <span className="sm:hidden">Vision</span>
          </button>

          {/* Agency Terminal Tab */}
          <button
            onClick={() => setActiveTab("agency")}
            className={`flex-1 py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-wide uppercase transition-all duration-300 ${
              activeTab === "agency"
                ? "bg-slate-900 border border-slate-800 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <TerminalIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Agency Terminal</span>
            <span className="sm:hidden">Terminal</span>
          </button>
        </div>

        {/* Tab Module Rendering Stage */}
        <div className="flex-1">
          {activeTab === "chat" && (
            <SpeechHub
              chatHistory={chatHistory}
              onSendMessage={handleSendMessage}
              isGenerating={isGenerating}
              onClearHistory={clearChatHistory}
            />
          )}

          {activeTab === "vision" && (
            <VisionFeed onSendMessage={handleSendMessage} />
          )}

          {activeTab === "agency" && (
            <AgencyTerminal
              files={virtualFiles}
              onAddFile={handleAddFile}
              onRemoveFile={handleRemoveFile}
              volume={volume}
              isMuted={isMuted}
              onUpdateVolume={setVolume}
              onToggleMute={() => setIsMuted(!isMuted)}
            />
          )}
        </div>
      </main>
    </div>
  );
}
