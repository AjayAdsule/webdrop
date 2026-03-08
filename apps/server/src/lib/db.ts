import { supabase } from "./supabase";
import type { TransferRecord } from "shared-types";

type InsertTransfer = {
  id: string;
  fileName: string;
  fileSize: number;
  fileType?: string;
  method: "p2p" | "cloud";
  status: "done" | "failed" | "rejected";
  fromName: string;
  toName: string;
  downloadUrl?: string;
};

export const db = {
  async createTransfer(payload: InsertTransfer) {
    const { error } = await supabase.from("transfers").insert({
      id: payload.id,
      file_name: payload.fileName,
      file_size: payload.fileSize,
      file_type: payload.fileType || null,
      method: payload.method,
      status: payload.status,
      from_name: payload.fromName,
      to_name: payload.toName,
      download_url: payload.downloadUrl || null,
    });
    if (error) throw error;
  },

  async listTransfers(): Promise<TransferRecord[]> {
    const { data, error } = await supabase
      .from("transfers")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw error;

    return (data || []).map((row: any) => ({
      id: row.id,
      fileName: row.file_name,
      fileSize: Number(row.file_size),
      method: row.method,
      status: row.status,
      fromName: row.from_name,
      toName: row.to_name,
      downloadUrl: row.download_url || undefined,
      createdAt: row.created_at,
    }));
  },
};
