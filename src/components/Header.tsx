import React, { useState, useEffect } from "react";
import { Cpu, Database, HardDrive, ShieldCheck, Wifi, Zap } from "lucide-react";

export default function Header() {
  const [metrics, setMetrics] = useState({
    cpu: 12,
    ram: "3.2 / 8.0 GB",
    latency: 12,
    status: "ONLINE",
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) => {
        const deltaCpu = Math.floor(Math.random() * 8) - 4;
        const newCpu = Math.max(2, Math.min(65, prev.cpu + deltaCpu));
        const deltaLatency = Math.floor(Math.random() * 4) - 2;
        const newLatency = Math.max(8, Math.min(25, prev.latency + deltaLatency));
        return {
          ...prev,
          cpu: newCpu,
          latency: newLatency,
        };
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="w-full glass rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 select-none mb-6">
      {/* Brand & Dynamic Logo */}
      <div className="flex items-center gap-4 w-full md:w-auto">
        <div className="relative flex items-center justify-center">
          {/* Inner gradient core with icon */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-teal-500 to-purple-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Zap className="w-5 h-5 text-white animate-pulse" />
          </div>
          {/* Outer decorative ring */}
          <div className="absolute -inset-1.5 rounded-full border border-dashed border-teal-500/20 animate-[spin_24s_linear_infinite]"></div>
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight accent-glow text-teal-400">
            SUPREM KNOWLEDGE
          </h1>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mono">
            Elite Intelligence OS v4.2.0
          </p>
        </div>
      </div>

      {/* Real-time Status Badges & Telemetry */}
      <div className="flex flex-wrap items-center justify-end gap-4 text-slate-300 font-mono text-xs w-full md:w-auto">
        {/* Voice active status */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20">
          <div className="w-2 h-2 rounded-full bg-teal-400 status-pulse"></div>
          <span className="text-[11px] font-semibold text-teal-400 tracking-wide uppercase">VOICE_MODEL ACTIVE</span>
        </div>

        {/* Screen sync status */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20">
          <div className="w-2 h-2 rounded-full bg-purple-400"></div>
          <span className="text-[11px] font-semibold text-purple-400 tracking-wide uppercase">SCREEN_SYNC LIVE</span>
        </div>

        {/* Latency and System parameters */}
        <div className="flex items-center gap-4 text-gray-500 text-xs font-mono border-l border-white/10 pl-4 py-1">
          <div className="hidden sm:flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-slate-600" />
            <span>CPU: {metrics.cpu}%</span>
          </div>
          <div className="hidden sm:flex items-center gap-1">
            <HardDrive className="w-3.5 h-3.5 text-slate-600" />
            <span>RAM: {metrics.ram}</span>
          </div>
          <div className="text-teal-500 font-semibold uppercase">
            LATENCY: {metrics.latency}ms
          </div>
        </div>
      </div>
    </header>
  );
}
