"use client";

import { useRef, useCallback } from "react";
import { socket } from "@/lib/socket";
import { getRTCConfig } from "@/lib/webrtc-config";
import { CHUNK_SIZE } from "@/lib/chunk";

export function useWebRTC() {
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<RTCDataChannel | null>(null);
  const receivedChunksRef = useRef<ArrayBuffer[]>([]);
  const receivedBytesRef = useRef(0);
  const currentPeerRef = useRef<string>("");

  const createPC = useCallback((peerSocketId: string) => {
    const pc = new RTCPeerConnection(getRTCConfig());
    currentPeerRef.current = peerSocketId;

    pc.onicecandidate = ({ candidate }) => {
      if (candidate && currentPeerRef.current) {
        socket.emit("signal:ice", {
          from: socket.id!,
          to: currentPeerRef.current,
          candidate: candidate.toJSON(),
        });
      }
    };

    pcRef.current = pc;
    return pc;
  }, []);

  const sendFile = useCallback(async (
    file: File,
    toSocketId: string,
    transferId: string,
    onProgress: (pct: number, bps: number) => void,
  ) => {
    const pc = createPC(toSocketId);
    const channel = pc.createDataChannel("fileTransfer", { ordered: true });
    channelRef.current = channel;

    let sentBytes = 0;
    let lastTime = Date.now();
    let lastBytes = 0;

    channel.onopen = async () => {
      const reader = file.stream().getReader();
      channel.bufferedAmountLowThreshold = 65_536;

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          channel.send(JSON.stringify({ type: "done" }));
          break;
        }

        while (channel.bufferedAmount > channel.bufferedAmountLowThreshold) {
          await new Promise((r) => setTimeout(r, 10));
        }

        for (let i = 0; i < value.byteLength; i += CHUNK_SIZE) {
          channel.send(value.buffer.slice(i, i + CHUNK_SIZE));
          sentBytes += Math.min(CHUNK_SIZE, value.byteLength - i);
        }

        const now = Date.now();
        if (now - lastTime > 500) {
          const bps = ((sentBytes - lastBytes) / (now - lastTime)) * 1000;
          onProgress(Math.round((sentBytes / file.size) * 100), bps);
          lastTime = now;
          lastBytes = sentBytes;
        }
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit("signal:offer", { from: socket.id!, to: toSocketId, transferId, sdp: offer });
  }, [createPC]);

  const receiveFile = useCallback((
    fileSize: number,
    fileType: string,
    fromSocketId: string,
    onProgress: (pct: number, bps: number) => void,
    onDone: (blob: Blob) => void,
  ) => {
    const pc = createPC(fromSocketId);
    receivedChunksRef.current = [];
    receivedBytesRef.current = 0;

    let lastTime = Date.now();
    let lastBytes = 0;

    pc.ondatachannel = ({ channel }) => {
      channelRef.current = channel;

      channel.onmessage = ({ data }) => {
        if (typeof data === "string") {
          try {
            const msg = JSON.parse(data);
            if (msg.type === "done") {
              const blob = new Blob(receivedChunksRef.current, { type: fileType });
              onDone(blob);
              return;
            }
          } catch {
            return;
          }
          return;
        }

        receivedChunksRef.current.push(data as ArrayBuffer);
        receivedBytesRef.current += (data as ArrayBuffer).byteLength;

        const now = Date.now();
        if (now - lastTime > 500) {
          const bps = ((receivedBytesRef.current - lastBytes) / (now - lastTime)) * 1000;
          onProgress(Math.round((receivedBytesRef.current / fileSize) * 100), bps);
          lastTime = now;
          lastBytes = receivedBytesRef.current;
        }
      };
    };

    return pc;
  }, [createPC]);

  const handleOffer = useCallback(async (
    pc: RTCPeerConnection,
    sdp: RTCSessionDescriptionInit,
    toSocketId: string,
    transferId: string,
  ) => {
    await pc.setRemoteDescription(sdp);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("signal:answer", { from: socket.id!, to: toSocketId, transferId, sdp: answer });
  }, []);

  const handleAnswer = useCallback(async (sdp: RTCSessionDescriptionInit) => {
    if (pcRef.current) {
      await pcRef.current.setRemoteDescription(sdp);
    }
  }, []);

  const addIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    if (pcRef.current) {
      await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }, []);

  const cleanup = useCallback(() => {
    channelRef.current?.close();
    pcRef.current?.close();
    pcRef.current = null;
    channelRef.current = null;
    receivedChunksRef.current = [];
    receivedBytesRef.current = 0;
    currentPeerRef.current = "";
  }, []);

  return { sendFile, receiveFile, handleOffer, handleAnswer, addIceCandidate, cleanup };
}
