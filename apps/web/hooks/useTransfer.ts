"use client";

import { useEffect, useRef } from "react";
import { socket } from "@/lib/socket";
import { useStore } from "@/store/useStore";
import { useWebRTC } from "./useWebRTC";
import type { SignalPayload, TransferRequest } from "shared-types";

export function useTransfer() {
  const {
    myName,
    mySocketId,
    selectedFile,
    onlineUsers,
    activeTransfer,
    setActiveTransfer,
    setIncomingRequest,
    updateProgress,
    addToHistory,
  } = useStore();

  const incomingPcRef = useRef<RTCPeerConnection | null>(null);
  const { sendFile, receiveFile, handleOffer, handleAnswer, addIceCandidate, cleanup } = useWebRTC();

  useEffect(() => {
    const onOffer = async (payload: SignalPayload) => {
      const current = useStore.getState().activeTransfer;
      if (!current) return;
      if (current.direction !== "receiving") return;

      if (!incomingPcRef.current) {
        incomingPcRef.current = receiveFile(
          current.fileSize,
          current.fileType || "application/octet-stream",
          payload.from,
          (pct, bps) => updateProgress(pct, bps),
          (blob) => {
            const url = URL.createObjectURL(blob);
            useStore.getState().setActiveTransfer({ ...current, status: "done", progress: 100, downloadUrl: url });
            addToHistory({
              id: current.transferId,
              fileName: current.fileName,
              fileSize: current.fileSize,
              method: "p2p",
              status: "done",
              fromName: current.peerName,
              toName: myName,
              createdAt: new Date().toISOString(),
              downloadUrl: url,
            });
          },
        );
      }

      await handleOffer(incomingPcRef.current, payload.sdp, payload.from, payload.transferId);
    };

    const onAnswer = async (payload: SignalPayload) => {
      await handleAnswer(payload.sdp);
    };

    const onIce = async ({ candidate }: { candidate: RTCIceCandidateInit }) => {
      await addIceCandidate(candidate);
    };

    socket.on("signal:offer", onOffer);
    socket.on("signal:answer", onAnswer);
    socket.on("signal:ice", onIce);

    return () => {
      socket.off("signal:offer", onOffer);
      socket.off("signal:answer", onAnswer);
      socket.off("signal:ice", onIce);
      incomingPcRef.current = null;
      cleanup();
    };
  }, [addIceCandidate, addToHistory, cleanup, handleAnswer, handleOffer, myName, receiveFile, updateProgress]);

  const requestTransfer = (toSocketId: string, toName: string) => {
    if (!selectedFile || !socket.id || activeTransfer) return;
    const transferId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const payload: TransferRequest = {
      transferId,
      fromSocketId: socket.id,
      fromName: myName,
      toSocketId,
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      fileType: selectedFile.type || "application/octet-stream",
    };

    setActiveTransfer({
      transferId,
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      direction: "sending",
      peerName: toName,
      peerSocketId: toSocketId,
      progress: 0,
      speedBps: 0,
      method: "p2p",
      status: "pending",
    });

    socket.emit("transfer:request", payload);
  };

  const acceptTransfer = (req: TransferRequest) => {
    const sender = onlineUsers.find((u) => u.socketId === req.fromSocketId);
    setActiveTransfer({
      transferId: req.transferId,
      fileName: req.fileName,
      fileSize: req.fileSize,
      fileType: req.fileType,
      direction: "receiving",
      peerName: sender?.name || req.fromName,
      peerSocketId: req.fromSocketId,
      progress: 0,
      speedBps: 0,
      method: "p2p",
      status: "accepted",
    });
    setIncomingRequest(null);
    socket.emit("transfer:accept", { transferId: req.transferId, fromSocketId: req.fromSocketId });
  };

  const rejectTransfer = (req: TransferRequest) => {
    socket.emit("transfer:reject", { transferId: req.transferId, fromSocketId: req.fromSocketId });
    setIncomingRequest(null);
  };

  const startSenderIfAccepted = async (transferId: string) => {
    const current = useStore.getState().activeTransfer;
    const file = useStore.getState().selectedFile;
    if (!current || !file) return;
    if (current.transferId !== transferId) return;

    useStore.getState().setActiveTransfer({ ...current, status: "transferring" });
    await sendFile(file, current.peerSocketId || "", current.transferId, (pct, bps) => {
      useStore.getState().updateProgress(pct, bps);
      if (pct >= 100) {
        const done = useStore.getState().activeTransfer;
        if (!done) return;
        useStore.getState().setActiveTransfer({ ...done, status: "done" });
        addToHistory({
          id: done.transferId,
          fileName: done.fileName,
          fileSize: done.fileSize,
          method: "p2p",
          status: "done",
          fromName: myName,
          toName: done.peerName,
          createdAt: new Date().toISOString(),
        });
      }
    });
  };

  const cancelTransfer = () => {
    const current = useStore.getState().activeTransfer;
    if (!current) return;
    if (current.peerSocketId) {
      socket.emit("transfer:cancel", { transferId: current.transferId, toSocketId: current.peerSocketId });
    }
    cleanup();
    setActiveTransfer(null);
  };

  return {
    requestTransfer,
    acceptTransfer,
    rejectTransfer,
    startSenderIfAccepted,
    cancelTransfer,
    mySocketId,
  };
}
