import React, { useState, useRef, useEffect } from "react";
import { Terminal, Folder, File, Volume2, VolumeX, Send, Plus, Trash2, ShieldAlert, Cpu, Check, Loader2, Sparkles, Mail } from "lucide-react";
import { VirtualFile, TerminalLog, QueuedEmail } from "../types";

interface AgencyTerminalProps {
  files: VirtualFile[];
  onAddFile: (name: string, type: "file" | "directory") => void;
  onRemoveFile: (name: string) => void;
  volume: number;
  isMuted: boolean;
  onUpdateVolume: (vol: number) => void;
  onToggleMute: () => void;
}

export default function AgencyTerminal({
  files,
  onAddFile,
  onRemoveFile,
  volume,
  isMuted,
  onUpdateVolume,
  onToggleMute,
}: AgencyTerminalProps) {
  const [cmdInput, setCmdInput] = useState("");
  const [logs, setLogs] = useState<TerminalLog[]>([
    {
      id: "1",
      text: "SUPREM AGENCY DAEMON v3.5 CONNECTED TO ROOT_SHELL",
      type: "info",
      timestamp: "08:30:00",
    },
    {
      id: "2",
      text: "Type 'help' to audit available terminal directives.",
      type: "success",
      timestamp: "08:30:01",
    },
  ]);
  
  const [newFileName, setNewFileName] = useState("");
  const [newFileType, setNewFileType] = useState<"file" | "directory">("file");
  const [emails, setEmails] = useState<QueuedEmail[]>([
    {
      id: "1",
      to: "admin@gemini-core.net",
      subject: "Cognitive Sync Notification",
      body: "Suprem Knowledge matrix has initiated fully integrated full-stack operational protocols. Latency stands at 18ms.",
      status: "transmitted",
      timestamp: "08:30:10",
    },
  ]);
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const [activeTask, setActiveTask] = useState<string | null>(null);
  const [taskProgress, setTaskProgress] = useState(0);

  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Handle manual command execution
  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    const parts = trimmed.split(" ");
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);
    const timestamp = new Date().toLocaleTimeString();

    // Add input to logs
    const inputLog: TerminalLog = {
      id: Math.random().toString(),
      text: `$ ${trimmed}`,
      type: "input",
      timestamp,
    };

    let newLogs: TerminalLog[] = [...logs, inputLog];

    switch (command) {
      case "help":
        newLogs.push({
          id: Math.random().toString(),
          text: `AVAILABLE DIRECTIVES:
- help : Prints this command audit log
- ls : Lists items in active virtual directory
- touch <name> : Creates a blank virtual file
- mkdir <name> : Creates a virtual directory folder
- rm <name> : Deletes a virtual folder or file
- volume <0-100> : Modifies local audio percentage level
- mute : Mutes/unmutes physical vocal feeds
- sysinfo : Audits active host container metadata and resource pools
- clear : Wipes the terminal history log`,
          type: "success",
          timestamp,
        });
        break;

      case "ls":
        const fileNames = files.map((f) => `[${f.type.toUpperCase()}] ${f.name} (${f.size || "DIR"})`).join("\n");
        newLogs.push({
          id: Math.random().toString(),
          text: fileNames ? `ACTIVE TREE DIRECTORY:\n${fileNames}` : "DIRECTORY IS CURRENTLY EMPTY.",
          type: "info",
          timestamp,
        });
        break;

      case "touch":
        if (!args[0]) {
          newLogs.push({
            id: Math.random().toString(),
            text: "ERROR: touch directive requires a name parameter.",
            type: "error",
            timestamp,
          });
        } else {
          onAddFile(args[0], "file");
          newLogs.push({
            id: Math.random().toString(),
            text: `SUCCESS: Virtual file '${args[0]}' compiled and stored in active VFS tree.`,
            type: "success",
            timestamp,
          });
        }
        break;

      case "mkdir":
        if (!args[0]) {
          newLogs.push({
            id: Math.random().toString(),
            text: "ERROR: mkdir directive requires a name parameter.",
            type: "error",
            timestamp,
          });
        } else {
          onAddFile(args[0], "directory");
          newLogs.push({
            id: Math.random().toString(),
            text: `SUCCESS: Virtual folder '${args[0]}' partitioned in active VFS tree.`,
            type: "success",
            timestamp,
          });
        }
        break;

      case "rm":
        if (!args[0]) {
          newLogs.push({
            id: Math.random().toString(),
            text: "ERROR: rm directive requires a target parameter.",
            type: "error",
            timestamp,
          });
        } else {
          const exists = files.some((f) => f.name === args[0]);
          if (exists) {
            onRemoveFile(args[0]);
            newLogs.push({
              id: Math.random().toString(),
              text: `SUCCESS: Target '${args[0]}' permanently purged from active VFS tree.`,
              type: "success",
              timestamp,
            });
          } else {
            newLogs.push({
              id: Math.random().toString(),
              text: `ERROR: Target '${args[0]}' not found in VFS paths.`,
              type: "error",
              timestamp,
            });
          }
        }
        break;

      case "volume":
        const level = parseInt(args[0], 10);
        if (isNaN(level) || level < 0 || level > 100) {
          newLogs.push({
            id: Math.random().toString(),
            text: "ERROR: volume directive requires integer parameter (0 - 100).",
            type: "error",
            timestamp,
          });
        } else {
          onUpdateVolume(level);
          newLogs.push({
            id: Math.random().toString(),
            text: `SUCCESS: Dynamic speaker output set to ${level}%.`,
            type: "success",
            timestamp,
          });
        }
        break;

      case "mute":
        onToggleMute();
        newLogs.push({
          id: Math.random().toString(),
          text: `SUCCESS: Mute state updated. Speaker output active: ${isMuted ? "ON" : "MUTED"}`,
          type: "success",
          timestamp,
        });
        break;

      case "sysinfo":
        newLogs.push({
          id: Math.random().toString(),
          text: `SYSTEM AUDIT:
- PROCESSOR: Intel Xeon Core Sandbox Virtual VM
- GATEWAY ADAPTER: http://localhost:3000
- PERSISTENCE MATRIX: State Synchronized RAM (Local VFS)
- THREAD EXECUTIONS: Multi-thread Node-Express Daemon
- ENCRYPTION METHOD: TLS 1.3 secure node pipeline`,
          type: "info",
          timestamp,
        });
        break;

      case "clear":
        setLogs([]);
        setCmdInput("");
        return;

      default:
        newLogs.push({
          id: Math.random().toString(),
          text: `ERROR: Directive '${command}' unrecognized. Type 'help' to audit valid operations.`,
          type: "error",
          timestamp,
        });
        break;
    }

    setLogs(newLogs);
    setCmdInput("");
  };

  const handleManualAddFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    onAddFile(newFileName.trim(), newFileType);
    
    // Log in terminal
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        text: `VFS LOG: File partition [${newFileType.toUpperCase()}] '${newFileName.trim()}' loaded successfully via dashboard.`,
        type: "success",
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);

    setNewFileName("");
  };

  const handleManualRemoveFile = (name: string) => {
    onRemoveFile(name);
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        text: `VFS LOG: Purged target '${name}' from VFS paths via dashboard.`,
        type: "info",
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  };

  const triggerSimulationTask = (taskName: string) => {
    if (activeTask) return;
    setActiveTask(taskName);
    setTaskProgress(0);

    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        text: `PIPELINE TRIGGERED: '${taskName}' pipeline execution starting...`,
        type: "info",
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);

    const interval = setInterval(() => {
      setTaskProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setActiveTask(null);
          
          setLogs((p) => [
            ...p,
            {
              id: Math.random().toString(),
              text: `PIPELINE SUCCESS: '${taskName}' executed fully. Matrix components normalized.`,
              type: "success",
              timestamp: new Date().toLocaleTimeString(),
            },
          ]);

          return 100;
        }
        return prev + 10;
      });
    }, 250);
  };

  const sendEmailMock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailTo || !emailSubject || !emailBody) return;

    setIsSendingEmail(true);

    setTimeout(() => {
      const timestamp = new Date().toLocaleTimeString();
      const newEmail: QueuedEmail = {
        id: Math.random().toString(),
        to: emailTo,
        subject: emailSubject,
        body: emailBody,
        status: "transmitted",
        timestamp,
      };

      setEmails((prev) => [newEmail, ...prev]);
      
      setLogs((p) => [
        ...p,
        {
          id: Math.random().toString(),
          text: `SMTP SUCCESS: Dispatched outbound mail transmission to [${emailTo}] securely.`,
          type: "success",
          timestamp,
        },
      ]);

      setEmailTo("");
      setEmailSubject("");
      setEmailBody("");
      setIsSendingEmail(false);
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] relative">
      
      {/* Left Column: Interactive Terminal CLI (7 Cols) */}
      <div className="lg:col-span-7 flex flex-col h-full glass rounded-3xl overflow-hidden">
        
        {/* Terminal Header */}
        <div className="bg-white/5 border-b border-white/5 p-4 px-6 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 font-mono text-teal-400 accent-glow font-bold">
            <Terminal className="w-4 h-4 text-teal-400 animate-pulse" />
            <span>ROOT_SHELL // SUPREM_DAEMON@PORT_3000</span>
          </div>
          <span className="text-gray-500 font-mono text-[10px]">Secure TTY pipeline</span>
        </div>

        {/* Scrollable logs */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 font-mono text-xs select-text scrollbar-thin scrollbar-thumb-white/10">
          {logs.map((log) => (
            <div
              key={log.id}
              className={`leading-relaxed border-l-2 pl-3 ${
                log.type === "input"
                  ? "border-teal-500 text-slate-100 font-semibold"
                  : log.type === "success"
                  ? "border-teal-400 text-teal-400/90 bg-teal-500/5 py-1 rounded-r-lg"
                  : log.type === "error"
                  ? "border-red-500 text-rose-400 bg-red-500/5 py-1 rounded-r-lg"
                  : "border-white/10 text-gray-400"
              }`}
            >
              <div className="flex items-center justify-between text-[9px] text-gray-500 select-none mb-1">
                <span>{log.type === "input" ? "USER_SHELL" : "DAEMON_OUT"}</span>
                <span>{log.timestamp}</span>
              </div>
              <pre className="whitespace-pre-wrap font-mono leading-relaxed">{log.text}</pre>
            </div>
          ))}
          <div ref={terminalEndRef} />
        </div>

        {/* Terminal input form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeCommand(cmdInput);
          }}
          className="bg-black/25 border-t border-white/5 p-4 flex items-center gap-3 relative"
        >
          <span className="text-teal-400 font-mono text-xs select-none">$</span>
          <input
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            placeholder="Issue manual directive (e.g., 'help', 'ls', 'touch index.tsx', 'sysinfo')..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl p-2 px-4 font-mono text-xs text-slate-100 placeholder-gray-600 focus:outline-none focus:border-teal-500/40 focus:ring-1 focus:ring-teal-500/20"
          />
          <button
            type="submit"
            className="p-2 px-4 rounded-xl bg-white/5 border border-white/10 hover:border-teal-500/30 text-teal-400 hover:text-teal-300 text-[10px] font-mono transition-all uppercase cursor-pointer hover:bg-white/10"
          >
            EXECUTE
          </button>
        </form>
      </div>

      {/* Right Column: Stateful Explorer & Control Center widgets (5 Cols) */}
      <div className="lg:col-span-5 flex flex-col gap-4 h-full overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/10">
        
        {/* Widget 1: Physical parameters (Volume/Mute Control) */}
        <div className="glass rounded-3xl p-5 space-y-4">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
            SPEAKER AUDIO PARAMETERS
          </p>
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={onToggleMute}
              className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                isMuted
                  ? "bg-red-500/10 border-red-500/20 text-red-400"
                  : "bg-teal-500/10 border-teal-500/20 text-teal-400"
              }`}
              title={isMuted ? "Unmute terminal alerts" : "Mute terminal alerts"}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>

            <div className="flex-1 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-gray-400">Speaker Level:</span>
                <span className={isMuted ? "text-red-400 font-bold" : "text-teal-400 font-bold accent-glow"}>
                  {isMuted ? "MUTED" : `${volume}%`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => onUpdateVolume(parseInt(e.target.value, 10))}
                className="w-full accent-teal-400 cursor-pointer h-1.5 bg-white/5 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Widget 2: Virtual File System Explorer */}
        <div className="glass rounded-3xl p-5 flex flex-col justify-between min-h-[240px]">
          <div>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-3.5">
              VIRTUAL FILE SYSTEM EXPLORER
            </p>

            {/* List current files */}
            <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/10">
              {files.map((file) => (
                <div
                  key={file.name}
                  className="group flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-teal-500/20 transition-all text-xs"
                >
                  <div className="flex items-center gap-2.5 font-mono text-gray-300">
                    {file.type === "directory" ? (
                      <Folder className="w-4 h-4 text-purple-400 shrink-0" />
                    ) : (
                      <File className="w-4 h-4 text-teal-400 shrink-0" />
                    )}
                    <span className="truncate max-w-[140px]">{file.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-gray-500 font-mono">
                      {file.size || "DIR"}
                    </span>
                    <button
                      onClick={() => handleManualRemoveFile(file.name)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-gray-500 hover:text-red-400 transition-all cursor-pointer"
                      title="Purge from registry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick inline creation form */}
          <form onSubmit={handleManualAddFile} className="flex gap-2 border-t border-white/5 pt-4 mt-4">
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="touch notes.txt..."
              className="flex-1 bg-white/5 border border-white/10 text-slate-200 placeholder-gray-600 rounded-xl text-[11px] p-2 focus:outline-none focus:border-teal-500/40"
            />
            <select
              value={newFileType}
              onChange={(e) => setNewFileType(e.target.value as "file" | "directory")}
              className="bg-white/5 border border-white/10 text-slate-300 text-[10px] rounded-xl p-2 focus:outline-none"
            >
              <option value="file">File</option>
              <option value="directory">Folder</option>
            </select>
            <button
              type="submit"
              className="p-2 px-3.5 rounded-xl bg-teal-500 text-slate-950 font-bold text-[10px] flex items-center gap-1.5 transition-all hover:bg-teal-400 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> ADD
            </button>
          </form>
        </div>

        {/* Widget 3: Automated Pipeline Triggers */}
        <div className="glass rounded-3xl p-5 space-y-4">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
            AUTOMATED TASK DIAGNOSTICS
          </p>
          
          {activeTask ? (
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-teal-400 uppercase font-semibold tracking-wide animate-pulse">Running: {activeTask}</span>
                <span className="text-teal-400 font-bold">{taskProgress}%</span>
              </div>
              <div className="w-full bg-black/40 rounded-full h-1.5">
                <div className="bg-teal-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${taskProgress}%` }}></div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => triggerSimulationTask("Security Audit Scan")}
                className="p-3 border border-white/10 bg-white/5 hover:bg-white/10 rounded-2xl flex items-center justify-center gap-2 text-slate-300 hover:text-teal-400 transition-all font-mono text-[10px] cursor-pointer font-semibold uppercase tracking-wider"
              >
                <ShieldAlert className="w-4 h-4 text-teal-400" />
                SECURITY SCAN
              </button>
              <button
                onClick={() => triggerSimulationTask("Sandbox Memory Purge")}
                className="p-3 border border-white/10 bg-white/5 hover:bg-white/10 rounded-2xl flex items-center justify-center gap-2 text-slate-300 hover:text-purple-400 transition-all font-mono text-[10px] cursor-pointer font-semibold uppercase tracking-wider"
              >
                <Cpu className="w-4 h-4 text-purple-400" />
                PURGE CORE RAM
              </button>
            </div>
          )}
        </div>

        {/* Widget 4: Simulated Outbound Email Queue */}
        <div className="glass rounded-3xl p-5 space-y-4 flex flex-col justify-between">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
            SMTP COMPOSER & MAIL QUEUE
          </p>

          {/* Email dispatch form */}
          <form onSubmit={sendEmailMock} className="space-y-2.5">
            <input
              type="email"
              value={emailTo}
              onChange={(e) => setEmailTo(e.target.value)}
              placeholder="Recipient address (e.g., admin@gemini-core.net)..."
              required
              className="w-full bg-white/5 border border-white/10 text-slate-200 placeholder-gray-600 rounded-xl text-[11px] p-2 px-3 focus:outline-none focus:border-teal-500/40"
            />
            <input
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder="Outbound subject title..."
              required
              className="w-full bg-white/5 border border-white/10 text-slate-200 placeholder-gray-600 rounded-xl text-[11px] p-2 px-3 focus:outline-none focus:border-teal-500/40"
            />
            <textarea
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              placeholder="Email body script..."
              required
              rows={2}
              className="w-full bg-white/5 border border-white/10 text-slate-200 placeholder-gray-600 rounded-xl text-[11px] p-2.5 px-3 focus:outline-none focus:border-teal-500/40 resize-none font-sans"
            />
            <button
              type="submit"
              disabled={isSendingEmail}
              className="w-full p-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-[11px] font-mono flex items-center justify-center gap-2 transition-all hover:shadow-[0_0_12px_rgba(45,212,191,0.4)] disabled:bg-white/5 disabled:text-gray-500 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSendingEmail ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  ROUTING TRANSMISSION...
                </>
              ) : (
                <>
                  <Mail className="w-4.5 h-4.5" />
                  DISPATCH SMTP EMAIL
                </>
              )}
            </button>
          </form>

          {/* Queued mail queue logs */}
          <div className="space-y-2 border-t border-white/5 pt-3.5 max-h-[110px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/10">
            {emails.map((m) => (
              <div key={m.id} className="p-3 bg-white/5 rounded-xl border border-white/10 text-[10px] font-mono flex justify-between gap-4">
                <div className="truncate flex-1">
                  <p className="text-gray-200 font-bold truncate">To: {m.to}</p>
                  <p className="text-gray-500 truncate">{m.subject}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-teal-400 uppercase font-bold text-[9px] bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded-lg">
                    TRANSMITTED
                  </span>
                  <p className="text-gray-600 text-[8px] mt-1.5">{m.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
