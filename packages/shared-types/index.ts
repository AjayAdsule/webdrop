export interface User {
  socketId: string;
  name: string;
  deviceType: "mobile" | "desktop" | "tablet";
  joinedAt: number;
}

export interface ServerToClientEvents {
  "user:joined": (user: User) => void;
  "user:left": (socketId: string) => void;
  "users:list": (users: User[]) => void;
  "transfer:request": (payload: TransferRequest) => void;
  "transfer:accepted": (transferId: string) => void;
  "transfer:rejected": (transferId: string) => void;
  "transfer:cancelled": (transferId: string) => void;
  "signal:offer": (payload: SignalPayload) => void;
  "signal:answer": (payload: SignalPayload) => void;
  "signal:ice": (payload: IcePayload) => void;
}

export interface ClientToServerEvents {
  "user:join": (name: string, deviceType: string) => void;
  "transfer:request": (payload: TransferRequest) => void;
  "transfer:accept": (payload: { transferId: string; fromSocketId: string }) => void;
  "transfer:reject": (payload: { transferId: string; fromSocketId: string }) => void;
  "transfer:cancel": (payload: { transferId: string; toSocketId: string }) => void;
  "signal:offer": (payload: SignalPayload) => void;
  "signal:answer": (payload: SignalPayload) => void;
  "signal:ice": (payload: IcePayload) => void;
}

export interface TransferRequest {
  transferId: string;
  fromSocketId: string;
  fromName: string;
  toSocketId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
}

export interface SignalPayload {
  from: string;
  to: string;
  transferId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface IcePayload {
  from: string;
  to: string;
  candidate: RTCIceCandidateInit;
}

export type TransferMethod = "p2p" | "cloud";
export type TransferStatus = "pending" | "accepted" | "rejected" | "transferring" | "done" | "failed";

export interface TransferRecord {
  id: string;
  fileName: string;
  fileSize: number;
  method: TransferMethod;
  status: TransferStatus;
  fromName: string;
  toName: string;
  downloadUrl?: string;
  createdAt: string;
}
