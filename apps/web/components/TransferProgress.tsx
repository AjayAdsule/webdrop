"use client";

import { Progress } from "@/components/ui/Progress";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

function mbps(bps: number) {
  return `${(bps / (1024 * 1024)).toFixed(2)} MB/s`;
}

export function TransferProgress({
  transfer,
  onCancel,
}: {
  transfer: {
    fileName: string;
    progress: number;
    speedBps: number;
    method: "p2p" | "cloud";
    direction: "sending" | "receiving";
    status: string;
    downloadUrl?: string;
  } | null;
  onCancel: () => void;
}) {
  if (!transfer) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 w-[360px]">
      <Card>
        <div className="mb-2 flex items-center justify-between">
          <div className="font-medium">{transfer.fileName}</div>
          <Badge variant={transfer.method === "p2p" ? "p2p" : "cloud"}>{transfer.method.toUpperCase()}</Badge>
        </div>
        <div className="mb-2 text-xs text-muted">{transfer.direction} | {mbps(transfer.speedBps)}</div>
        <Progress value={transfer.progress} />
        <div className="mt-3 flex gap-2">
          {transfer.status === "done" && transfer.downloadUrl ? (
            <a href={transfer.downloadUrl} download={transfer.fileName} className="flex-1">
              <Button className="w-full">Download</Button>
            </a>
          ) : transfer.status === "done" ? (
            <Button className="flex-1" disabled>Sent!</Button>
          ) : (
            <Button className="flex-1" variant="danger" onClick={onCancel}>Cancel</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
