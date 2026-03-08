"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { socket } from "@/lib/socket";
import { useStore } from "@/store/useStore";
import { useSocket } from "@/hooks/useSocket";
import { useTransfer } from "@/hooks/useTransfer";
import { FileDropzone } from "@/components/FileDropzone";
import { UserList } from "@/components/UserList";
import { TransferRequest } from "@/components/TransferRequest";
import { TransferProgress } from "@/components/TransferProgress";
import { TransferHistory } from "@/components/TransferHistory";
import { Card } from "@/components/ui/Card";

export default function RoomPage() {
  useSocket();
  const router = useRouter();
  const {
    myName,
    mySocketId,
    onlineUsers,
    selectedFile,
    incomingRequest,
    activeTransfer,
    history,
    setIdentity,
    setOnlineUsers,
    addUser,
    removeUser,
    setIncomingRequest,
    setSelectedFile,
    setHistory,
    setActiveTransfer,
  } = useStore();

  const { requestTransfer, acceptTransfer, rejectTransfer, startSenderIfAccepted, cancelTransfer } = useTransfer();

  useEffect(() => {
    const name = localStorage.getItem("webdrop:name");
    const device = localStorage.getItem("webdrop:device") || "desktop";
    if (!name) {
      router.push("/");
      return;
    }

    const onConnect = () => {
      setIdentity(name, socket.id || "");
      socket.emit("user:join", name, device);
    };

    const onUsers = (users: any[]) => {
      setOnlineUsers(users);
      setIdentity(name, socket.id || "");
    };

    const onJoined = (user: any) => addUser(user);
    const onLeft = (socketId: string) => removeUser(socketId);
    const onRequest = (payload: any) => setIncomingRequest(payload);
    const onAccepted = (transferId: string) => {
      setActiveTransfer(useStore.getState().activeTransfer ? { ...useStore.getState().activeTransfer!, status: "accepted" } : null);
      startSenderIfAccepted(transferId);
    };
    const onRejected = () => {
      setActiveTransfer(null);
      alert("Transfer rejected");
    };

    socket.on("connect", onConnect);
    socket.on("users:list", onUsers);
    socket.on("user:joined", onJoined);
    socket.on("user:left", onLeft);
    socket.on("transfer:request", onRequest);
    socket.on("transfer:accepted", onAccepted);
    socket.on("transfer:rejected", onRejected);
    socket.on("transfer:cancelled", () => setActiveTransfer(null));

    fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/history`)
      .then((r) => r.json())
      .then((data) => setHistory(data.history || []))
      .catch(() => setHistory([]));

    if (socket.connected) onConnect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("users:list", onUsers);
      socket.off("user:joined", onJoined);
      socket.off("user:left", onLeft);
      socket.off("transfer:request", onRequest);
      socket.off("transfer:accepted", onAccepted);
      socket.off("transfer:rejected", onRejected);
      socket.off("transfer:cancelled");
    };
  }, [addUser, removeUser, router, setActiveTransfer, setHistory, setIdentity, setIncomingRequest, setOnlineUsers, startSenderIfAccepted]);

  return (
    <main className="min-h-screen p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <header className="flex items-center justify-between rounded-xl border border-line bg-panel p-4">
          <div>
            <h1 className="text-xl font-semibold">WebDrop Room</h1>
            <p className="text-xs text-muted">Signed in as {myName || "..."}</p>
          </div>
          <p className="text-xs text-muted">Socket: {mySocketId || "connecting..."}</p>
        </header>

        <div className="grid gap-4 lg:grid-cols-10">
          <section className="lg:col-span-3">
            <FileDropzone file={selectedFile} onFile={setSelectedFile} />
            <Card className="mt-4 text-xs text-muted">
              Select a file first, then click an online user to send.
            </Card>
          </section>

          <section className="lg:col-span-7">
            <UserList
              users={[...onlineUsers, ...(mySocketId ? [{ socketId: mySocketId, name: myName || "You", deviceType: "desktop", joinedAt: Date.now() } as any] : [])]}
              mySocketId={mySocketId}
              transferLocked={Boolean(activeTransfer)}
              onPick={(u) => {
                if (!selectedFile) {
                  alert("Pick a file first");
                  return;
                }
                requestTransfer(u.socketId, u.name);
              }}
            />
          </section>
        </div>

        <TransferHistory items={history} />
      </div>

      <TransferRequest request={incomingRequest} onAccept={acceptTransfer} onReject={rejectTransfer} />
      <TransferProgress transfer={activeTransfer as any} onCancel={cancelTransfer} />
    </main>
  );
}
