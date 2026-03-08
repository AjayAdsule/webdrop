import { create } from "zustand";
import type { User, TransferRequest, TransferRecord, TransferStatus } from "shared-types";

interface ActiveTransfer {
  transferId: string;
  fileName: string;
  fileSize: number;
  direction: "sending" | "receiving";
  peerName: string;
  progress: number;
  speedBps: number;
  method: "p2p" | "cloud";
  status: TransferStatus;
  peerSocketId?: string;
  fileType?: string;
  downloadUrl?: string;
}

interface Store {
  myName: string;
  mySocketId: string;
  setIdentity: (name: string, socketId: string) => void;

  onlineUsers: User[];
  setOnlineUsers: (users: User[]) => void;
  addUser: (user: User) => void;
  removeUser: (socketId: string) => void;

  incomingRequest: TransferRequest | null;
  setIncomingRequest: (req: TransferRequest | null) => void;

  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;

  activeTransfer: ActiveTransfer | null;
  setActiveTransfer: (t: ActiveTransfer | null) => void;
  updateProgress: (progress: number, speedBps: number) => void;

  history: TransferRecord[];
  setHistory: (records: TransferRecord[]) => void;
  addToHistory: (record: TransferRecord) => void;
}

export const useStore = create<Store>((set) => ({
  myName: "",
  mySocketId: "",
  setIdentity: (name, socketId) => set({ myName: name, mySocketId: socketId }),

  onlineUsers: [],
  setOnlineUsers: (users) => set({ onlineUsers: users }),
  addUser: (user) => set((s) => ({ onlineUsers: [...s.onlineUsers.filter((u) => u.socketId !== user.socketId), user] })),
  removeUser: (socketId) => set((s) => ({ onlineUsers: s.onlineUsers.filter((u) => u.socketId !== socketId) })),

  incomingRequest: null,
  setIncomingRequest: (req) => set({ incomingRequest: req }),

  selectedFile: null,
  setSelectedFile: (file) => set({ selectedFile: file }),

  activeTransfer: null,
  setActiveTransfer: (t) => set({ activeTransfer: t }),
  updateProgress: (progress, speedBps) => set((s) => ({ activeTransfer: s.activeTransfer ? { ...s.activeTransfer, progress, speedBps } : null })),

  history: [],
  setHistory: (records) => set({ history: records }),
  addToHistory: (record) => set((s) => ({ history: [record, ...s.history] })),
}));
