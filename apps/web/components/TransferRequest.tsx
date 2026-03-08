"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import type { TransferRequest as RequestType } from "shared-types";

function fmt(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function TransferRequest({
  request,
  onAccept,
  onReject,
}: {
  request: RequestType | null;
  onAccept: (r: RequestType) => void;
  onReject: (r: RequestType) => void;
}) {
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (!request) return;
    setSeconds(30);
    const timer = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(timer);
          onReject(request);
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [request, onReject]);

  return (
    <Modal open={Boolean(request)} title="Incoming Transfer Request">
      {request ? (
        <div className="space-y-4">
          <p className="text-sm text-muted"><strong>{request.fromName}</strong> wants to send you a file.</p>
          <div className="rounded-md bg-slate-900/60 p-3 text-sm">
            <div>{request.fileName}</div>
            <div className="text-muted">{fmt(request.fileSize)}</div>
          </div>
          <div className="text-xs text-amber-300">Auto reject in {seconds}s</div>
          <div className="flex gap-2">
            <Button className="flex-1" variant="primary" onClick={() => onAccept(request)}>Accept</Button>
            <Button className="flex-1" variant="danger" onClick={() => onReject(request)}>Reject</Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
