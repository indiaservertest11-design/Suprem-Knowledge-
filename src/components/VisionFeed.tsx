import React, { useState, useRef, useEffect } from "react";
import { Monitor, Play, Square, Eye, Sparkles, Code, Terminal, AlertTriangle, Shield, Check, Loader2 } from "lucide-react";

interface VisionFeedProps {
  onSendMessage: (text: string, image?: string) => Promise<void>;
}

export default function VisionFeed({ onSendMessage }: VisionFeedProps) {
  const [streamActive, setStreamActive] = useState(false);
  const [selectedMock, setSelectedMock] = useState<"ide" | "security" | "db">("ide");
  const [analysisText, setAnalysisText] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [visionError, setVisionError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Stop stream on unmount
  useEffect(() => {
    return () => {
      stopScreenShare();
    };
  }, []);

  const startScreenShare = async () => {
    try {
      setVisionError(null);
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "monitor",
        } as any,
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      streamRef.current = stream;
      setStreamActive(true);

      // Listen for when user stops sharing via browser bar
      stream.getVideoTracks()[0].onended = () => {
        stopScreenShare();
      };
    } catch (err: any) {
      console.warn("Screen share declined/failed:", err);
      setVisionError("Physical screen-sharing permission declined or unsupported. Reverting to Virtual Desktop feeds.");
      setStreamActive(false);
    }
  };

  const stopScreenShare = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
  };

  // Triggers Gemini analysis of either the active screen share or the mock workspace
  const analyzeActiveFeed = async () => {
    setIsAnalyzing(true);
    setVisionError(null);
    setAnalysisText("");

    try {
      let base64Image = "";
      let prompt = "";

      if (streamActive && videoRef.current && canvasRef.current) {
        // Capture frame from active video stream
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          base64Image = canvas.toDataURL("image/png");
          prompt = `Analyze this live screen capture of the user's workspace. Identify the active application, detect any notable code blocks, errors, or structures, and give a highly intelligent, sharp, and concise diagnostic of the user's focus. Keep the tone elite, confident, and empathetic, as "Suprem Knowledge".`;
        }
      }

      // If no active live stream or capture failed, we send the structured mock screen context to Gemini
      if (!base64Image) {
        // Use standard pre-encoded compact PNG files, or describe the highly detailed mock screen for a real customized response!
        // We can pass a simulated screenshot (a neat graphic canvas snapshot) of our mock environment
        const canvas = canvasRef.current || document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (ctx) {
          canvas.width = 800;
          canvas.height = 500;
          
          // Draw high-tech representation on canvas
          ctx.fillStyle = "#020617"; // Slate 950
          ctx.fillRect(0, 0, 800, 500);

          if (selectedMock === "ide") {
            ctx.fillStyle = "#0f172a"; // Slate 900
            ctx.fillRect(20, 20, 760, 460);
            ctx.fillStyle = "#10b981"; // Emerald
            ctx.font = "bold 16px monospace";
            ctx.fillText("SUPREM_KNOWLEDGE_IDE // SOURCE_CODE.tsx", 40, 50);
            ctx.fillStyle = "#64748b";
            ctx.fillText("Line 42: const aiCore = new GoogleGenAI({ apiKey: undefined })", 40, 100);
            ctx.fillStyle = "#f43f5e"; // Rose
            ctx.fillText(">> SyntaxError: Critical parameter API_KEY is undefined", 40, 140);
            ctx.fillStyle = "#06b6d4"; // Cyan
            ctx.fillText("Line 43: console.log('Matrix fully loaded!')", 40, 180);
            prompt = `Analyze this simulated VS Code IDE workspace screenshot. It contains a file named 'SOURCE_CODE.tsx' with an error on line 42 indicating 'Critical parameter API_KEY is undefined' which prevents the aiCore from launching. Give an extremely sharp, witty, and empathetically smart diagnostic of how to resolve this. Keep the tone matching the elite 'Suprem Knowledge' persona.`;
          } else if (selectedMock === "security") {
            ctx.fillStyle = "#080710";
            ctx.fillRect(20, 20, 760, 460);
            ctx.fillStyle = "#ef4444"; // Red
            ctx.font = "bold 16px monospace";
            ctx.fillText("FIREWALL SECURITY GRID // PORT STATUS", 40, 50);
            ctx.fillStyle = "#e2e8f0";
            ctx.fillText("[+] SCANNING PORTS...", 40, 100);
            ctx.fillText("[!] PORT 3000: OPEN [HTTP SERVER ACTIVE]", 40, 140);
            ctx.fillStyle = "#f59e0b"; // Amber
            ctx.fillText("[W] EXPOSED SYSTEM: VIRTUAL_BOX_CONTAINER", 40, 180);
            ctx.fillStyle = "#10b981";
            ctx.fillText("[S] CORE SYSTEMS: SECURED BY ANOMALY GUARD", 40, 220);
            prompt = `Analyze this simulated Firewall Security Grid dashboard screenshot. It shows Port 3000 open with HTTP Server Active, warning about Virtual Box Container exposure, but confirming Core Systems are secured by Anomaly Guard. Provide an advanced threat assessment, audit analysis, and confident expert remarks in your distinctive elite 'Suprem Knowledge' voice.`;
          } else {
            ctx.fillStyle = "#030712";
            ctx.fillRect(20, 20, 760, 460);
            ctx.fillStyle = "#06b6d4"; // Cyan
            ctx.font = "bold 16px monospace";
            ctx.fillText("DATABASE MONITOR // RECHART ENGINE", 40, 50);
            ctx.fillStyle = "#a1a1aa";
            ctx.fillText("Query Execution Rate: 1,240 req/sec", 40, 100);
            ctx.fillText("Connection Pools Active: 18 / 20", 40, 140);
            ctx.fillStyle = "#10b981";
            ctx.fillText("Cache hit ratio: 98.4% [OPTIMAL STATUS]", 40, 180);
            ctx.fillStyle = "#e11d48"; // Rose
            ctx.fillText("Warning: Pool exhaustion threat high (18/20 allocation)", 40, 220);
            prompt = `Analyze this database query monitor diagnostics screenshot. It reports query rate of 1240 req/sec, connection pools active at 18/20, cache hit ratio at 98.4% optimal status, but issues a warning: connection pool exhaustion threat high. Deliver an expert, highly intelligent database diagnostic in your elite, witty, and empathetic 'Suprem Knowledge' tone.`;
          }
          base64Image = canvas.toDataURL("image/png");
        }
      }

      // Send to server-side Gemini Vision API
      const res = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image, prompt }),
      });

      const data = await res.json();
      if (res.ok) {
        setAnalysisText(data.text);
      } else {
        setVisionError(data.error || "Vision processing failed.");
      }
    } catch (err: any) {
      console.error("Vision analyze error:", err);
      setVisionError("Cognitive perception network failed. Please check endpoint routing.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Render a beautiful interactive graphic to represent mock workspaces
  const renderMockPreview = () => {
    switch (selectedMock) {
      case "ide":
        return (
          <div className="w-full h-full bg-[#0d1117] text-slate-300 font-mono text-[11px] md:text-xs p-4 flex flex-col justify-between border border-slate-800 rounded-lg overflow-hidden select-none">
            {/* Tab header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-400">SOURCE_CODE.tsx</span>
                <span className="text-[9px] bg-red-950/80 text-rose-400 px-1 py-0.5 rounded border border-rose-950/60 font-sans">
                  1 Syntactic Fault
                </span>
              </div>
              <span className="text-slate-600 text-[10px]">React TSX</span>
            </div>

            {/* Code Body */}
            <div className="flex-1 space-y-1.5 overflow-y-auto">
              <div>
                <span className="text-slate-500">39 |</span>{" "}
                <span className="text-indigo-400">import</span>{" "}
                <span className="text-slate-200">{"{ GoogleGenAI }"}</span>{" "}
                <span className="text-indigo-400">from</span>{" "}
                <span className="text-emerald-400">"@google/genai"</span>;
              </div>
              <div>
                <span className="text-slate-500">40 |</span>
              </div>
              <div className="bg-rose-950/30 border-l-2 border-rose-500 py-0.5 px-1.5 rounded-r">
                <span className="text-rose-400 font-bold">41 |</span>{" "}
                <span className="text-indigo-400">const</span>{" "}
                <span className="text-amber-400">aiCore</span> ={" "}
                <span className="text-indigo-400">new</span>{" "}
                <span className="text-cyan-400">GoogleGenAI</span>
                <span className="text-slate-200">{"({ apiKey: "}</span>
                <span className="text-rose-500 font-bold underline">undefined</span>
                <span className="text-slate-200">{" })"}</span>;
              </div>
              <div className="text-rose-400 pl-8 text-[10px] flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                <span>[SyntaxError] Initialization error: API_KEY must be a valid string literal</span>
              </div>
              <div>
                <span className="text-slate-500">42 |</span>
              </div>
              <div>
                <span className="text-slate-500">43 |</span>{" "}
                <span className="text-slate-200">aiCore.models.</span>
                <span className="text-yellow-400">generateContent</span>
                <span className="text-slate-200">{"({ model: "}</span>
                <span className="text-emerald-400">"gemini-3.5-flash"</span>
                <span className="text-slate-200">{" , ... })"}</span>;
              </div>
            </div>

            {/* Terminal bar */}
            <div className="border-t border-slate-800 pt-2.5 mt-3 flex items-center justify-between text-slate-500 text-[10px]">
              <span>Console output</span>
              <span className="text-rose-500 font-medium">Build: FAILED</span>
            </div>
          </div>
        );

      case "security":
        return (
          <div className="w-full h-full bg-[#07070d] text-slate-300 font-mono text-[11px] md:text-xs p-4 flex flex-col justify-between border border-slate-800 rounded-lg overflow-hidden select-none">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-rose-500" />
                <span className="text-slate-400 font-bold">FIREWALL SECURITY GRID</span>
              </div>
              <span className="text-rose-500 text-[10px] animate-pulse">● EXPOSURE DETECTED</span>
            </div>

            <div className="flex-1 space-y-2">
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
                  <p className="text-slate-500 uppercase">Incoming Connections</p>
                  <p className="text-slate-100 font-bold text-sm mt-0.5">14.2k req/m</p>
                </div>
                <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
                  <p className="text-slate-500 uppercase">Filtered Attacks</p>
                  <p className="text-emerald-400 font-bold text-sm mt-0.5">128 Blocked</p>
                </div>
              </div>

              <div className="p-2.5 bg-rose-950/25 border border-rose-900/30 rounded text-rose-300 space-y-1">
                <p className="font-bold text-[10px] text-rose-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  WARNING: PORT 3000 UNFILTERED
                </p>
                <p className="text-[10px] leading-relaxed">
                  The container ingress proxy has mapped Port 3000 to public endpoints. Threat level: MODERATE. Security audit requested.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-2.5 mt-3 text-[10px] text-slate-500">
              Gateway: <span className="text-slate-300 font-semibold">10.128.0.42</span>
            </div>
          </div>
        );

      case "db":
        return (
          <div className="w-full h-full bg-[#020912] text-slate-300 font-mono text-[11px] md:text-xs p-4 flex flex-col justify-between border border-slate-800 rounded-lg overflow-hidden select-none">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="text-slate-400">DATABASE DIAGNOSTIC</span>
              </div>
              <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                <Check className="w-3 h-3" /> Healthy
              </span>
            </div>

            <div className="flex-1 space-y-2">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Cache hit ratio:</span>
                  <span className="text-emerald-400 font-bold">98.4%</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-1.5">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: "98.4%" }}></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Connection Pools:</span>
                  <span className="text-amber-400 font-bold">18 / 20 Allocate</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-1.5">
                  <div className="bg-amber-500 h-1.5 rounded-full animate-pulse" style={{ width: "90%" }}></div>
                </div>
              </div>

              <div className="text-[10px] text-cyan-400/90 leading-relaxed bg-cyan-950/20 p-2 rounded border border-cyan-950/40 mt-2">
                💡 <span className="font-bold text-slate-200">DBA NOTICE:</span> Query rates peaked at 1.2k/sec during schema load. Scaling threshold optimal.
              </div>
            </div>

            <div className="border-t border-slate-800 pt-2.5 mt-3 text-[10px] text-slate-500 flex justify-between">
              <span>Engine: PostgreSQL v16</span>
              <span>Drizzle ORM</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] relative">
      
      {/* Left Area: Screen stream / Mock selection (8 Cols) */}
      <div className="lg:col-span-7 flex flex-col gap-4 h-full justify-between">
        <div className="flex-1 glass rounded-3xl overflow-hidden relative flex flex-col justify-between">
          
          {/* Header Bar */}
          <div className="bg-white/5 px-5 py-3 flex items-center justify-between border-b border-white/5 text-xs">
            <div className="flex items-center gap-2">
              <Monitor className="w-4 h-4 text-teal-400 animate-pulse" />
              <span className="font-mono text-teal-400 accent-glow font-bold uppercase tracking-wider">
                {streamActive ? "LIVE SCREEN SHARE FEED" : "VIRTUAL DESKTOP ENGINE"}
              </span>
            </div>

            {streamActive ? (
              <span className="text-red-400 font-mono flex items-center gap-1.5 animate-pulse text-[11px]">
                <Square className="w-2.5 h-2.5 fill-red-500 border-none text-red-500" />
                BROADCAST ACTIVE
              </span>
            ) : (
              <span className="text-gray-500 font-mono text-[11px]">STANDBY // FALLBACK</span>
            )}
          </div>

          {/* Media Content Stage */}
          <div className="flex-1 p-6 relative flex items-center justify-center min-h-[220px]">
            {/* Live Video element for screen capture */}
            <video
              ref={videoRef}
              className={`w-full h-full object-contain rounded-2xl ${streamActive ? "block" : "hidden"}`}
              muted
              playsInline
            />

            {/* Mock Visualizer fallback if live streaming is idle */}
            {!streamActive && (
              <div className="w-full h-full flex items-center justify-center max-w-lg mx-auto">
                {renderMockPreview()}
              </div>
            )}

            {/* Hidden canvas for capturing frame snapshots */}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          {/* Trigger Panel bar */}
          <div className="bg-black/25 border-t border-white/5 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {streamActive ? (
                <button
                  onClick={stopScreenShare}
                  className="bg-red-950/40 border border-red-800/60 text-red-400 hover:bg-red-900/60 p-2.5 px-4 rounded-xl flex items-center gap-2 font-mono text-xs font-bold transition-all cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  DISCONNECT FEED
                </button>
              ) : (
                <button
                  onClick={startScreenShare}
                  className="bg-teal-500/10 border border-teal-500/20 text-teal-400 hover:bg-teal-500/20 p-2.5 px-4 rounded-xl flex items-center gap-2 font-mono text-xs font-bold transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  INITIATE LIVE CAPTURE
                </button>
              )}
            </div>

            <button
              onClick={analyzeActiveFeed}
              disabled={isAnalyzing}
              className={`p-2.5 px-6 rounded-xl font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isAnalyzing
                  ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10"
                  : "bg-teal-500 hover:bg-teal-400 text-slate-950 hover:shadow-[0_0_15px_rgba(45,212,191,0.4)]"
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  PERCEIVING INPUT...
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  AUDIT & ANALYZE ACTIVE FEED
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mock selection selector options if live stream is off */}
        {!streamActive && (
          <div className="glass rounded-3xl p-4 flex flex-col gap-2">
            <p className="text-[11px] font-mono text-gray-400 uppercase tracking-wider px-1">
              Select Virtual Diagnostic Sandbox:
            </p>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setSelectedMock("ide")}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  selectedMock === "ide"
                    ? "bg-teal-500/10 border-teal-500/30 text-teal-400 shadow-[0_0_12px_rgba(45,212,191,0.15)] font-semibold"
                    : "bg-white/5 border-white/10 text-gray-400 hover:text-gray-200"
                }`}
              >
                <Code className="w-4 h-4" />
                <span className="text-[10px] font-mono">VS Code IDE</span>
              </button>

              <button
                onClick={() => setSelectedMock("security")}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  selectedMock === "security"
                    ? "bg-purple-500/10 border-purple-500/30 text-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.15)] font-semibold"
                    : "bg-white/5 border-white/10 text-gray-400 hover:text-gray-200"
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="text-[10px] font-mono">Firewall Grid</span>
              </button>

              <button
                onClick={() => setSelectedMock("db")}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  selectedMock === "db"
                    ? "bg-teal-500/10 border-teal-500/30 text-teal-400 shadow-[0_0_12px_rgba(45,212,191,0.15)] font-semibold"
                    : "bg-white/5 border-white/10 text-gray-400 hover:text-gray-200"
                }`}
              >
                <Terminal className="w-4 h-4" />
                <span className="text-[10px] font-mono">Database Pools</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Area: Diagnostic Perception result panel (5 Cols) */}
      <div className="lg:col-span-5 h-full flex flex-col glass rounded-3xl overflow-hidden">
        
        {/* Title Bar */}
        <div className="bg-white/5 border-b border-white/5 p-4 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-400 animate-pulse" />
            <h3 className="text-xs font-mono tracking-wider text-teal-400 accent-glow uppercase">
              NEURAL PERCEPTION UNIT
            </h3>
          </div>
        </div>

        {/* Content Box */}
        <div className="flex-1 p-6 overflow-y-auto font-sans text-sm text-slate-300 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
          {isAnalyzing ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
              <p className="text-xs font-mono text-emerald-400 tracking-widest uppercase animate-pulse">
                PERCEIVING VISUAL FEED...
              </p>
              <p className="text-[11px] text-slate-500 font-sans max-w-xs">
                Capturing active matrix buffers, compiling pixel arrays, and translating OCR patterns into the cognitive model.
              </p>
            </div>
          ) : visionError ? (
            <div className="p-4 rounded bg-red-950/20 border border-red-900/40 text-red-400 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold uppercase tracking-wider">Perception Fault</p>
                <p className="mt-1 leading-relaxed">{visionError}</p>
              </div>
            </div>
          ) : analysisText ? (
            <div className="space-y-4">
              {/* Glowing header */}
              <div className="border border-teal-500/20 bg-teal-500/5 p-3 px-4 rounded-xl flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-teal-400 status-pulse"></div>
                <span className="text-[11px] font-mono text-teal-400 uppercase font-semibold tracking-wider">
                  SUCCESS: Matrix Perception Synced
                </span>
              </div>

              {/* Response markdown renderer */}
              <div className="space-y-3 font-sans leading-relaxed text-slate-300 pr-1 select-text">
                {analysisText.split("\n").map((line, idx) => {
                  let formattedLine = line;
                  
                  // Simple sanitization and inline element parsing
                  formattedLine = formattedLine
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;");

                  return (
                    <p
                      key={idx}
                      className={`text-sm ${
                        line.startsWith("-") || line.startsWith("*") ? "pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-teal-400" : ""
                      }`}
                      dangerouslySetInnerHTML={{
                        __html: formattedLine
                          .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-teal-400 font-semibold">$1</strong>')
                          .replace(/`([^`]+)`/g, '<code class="bg-white/5 text-teal-300 border border-white/10 px-1 py-0.5 rounded font-mono text-xs">$1</code>')
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-xs mx-auto space-y-3">
              <Eye className="w-10 h-10 text-slate-600 animate-pulse" />
              <div>
                <p className="text-slate-300 font-medium text-xs font-mono uppercase tracking-wider">
                  Vision Node Standby
                </p>
                <p className="text-xs text-slate-500 font-sans mt-1">
                  Start screen sharing to let Suprem Knowledge observe your physical workspace in real-time, or select a Virtual Diagnostic Sandbox above to verify capabilities!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
