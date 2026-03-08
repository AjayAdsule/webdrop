"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function detectDeviceType() {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return "tablet";
  if (/mobi|android|iphone/.test(ua)) return "mobile";
  return "desktop";
}

export default function HomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const deviceType = useMemo(() => detectDeviceType(), []);

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-bold">WebDrop</h1>
        <p className="mb-4 mt-1 text-sm text-muted">AirDrop for the Web</p>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            localStorage.setItem("webdrop:name", name.trim());
            localStorage.setItem("webdrop:device", deviceType);
            router.push("/room");
          }}
        >
          <div>
            <label className="mb-1 block text-xs text-muted">Your name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-line bg-slate-900/60 px-3 py-2 outline-none focus:border-accent"
              placeholder="Enter name"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted">Device type</label>
            <input value={deviceType} readOnly className="w-full rounded-lg border border-line bg-slate-900/60 px-3 py-2" />
          </div>

          <Button className="w-full" type="submit">Join Room</Button>
        </form>
      </Card>
    </main>
  );
}
