export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface VirtualFile {
  name: string;
  type: "file" | "directory";
  size?: string;
  createdAt: string;
}

export interface TerminalLog {
  id: string;
  text: string;
  type: "info" | "success" | "error" | "input";
  timestamp: string;
}

export interface QueuedEmail {
  id: string;
  to: string;
  subject: string;
  body: string;
  status: "draft" | "queued" | "transmitted";
  timestamp: string;
}

export interface SystemState {
  volume: number;
  isMuted: boolean;
  cpuLoad: number;
  ramUsage: string;
  virtualFiles: VirtualFile[];
  queuedEmails: QueuedEmail[];
  terminalLogs: TerminalLog[];
}
