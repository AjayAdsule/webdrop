import { Badge } from "@/components/ui/Badge";
import type { TransferRecord } from "shared-types";

function size(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${Math.ceil(bytes / 1024)} KB`;
}

export function TransferHistory({ items }: { items: TransferRecord[] }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-4">
      <h3 className="mb-3 text-sm font-semibold">Transfer History</h3>
      <div className="max-h-64 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-muted">
            <tr>
              <th className="pb-2">Date</th>
              <th className="pb-2">File</th>
              <th className="pb-2">From-To</th>
              <th className="pb-2">Size</th>
              <th className="pb-2">Method</th>
              <th className="pb-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((h) => (
              <tr key={h.id} className="border-t border-line/60">
                <td className="py-2 text-xs">{new Date(h.createdAt).toLocaleString()}</td>
                <td className="py-2">{h.fileName}</td>
                <td className="py-2 text-xs text-muted">{h.fromName} {" -> "} {h.toName}</td>
                <td className="py-2 text-xs">{size(h.fileSize)}</td>
                <td className="py-2">
                  <Badge variant={h.method === "p2p" ? "p2p" : "cloud"}>{h.method.toUpperCase()}</Badge>
                </td>
                <td className="py-2 text-xs">{h.status}</td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td className="py-4 text-xs text-muted" colSpan={6}>No transfers yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
