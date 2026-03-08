"use client";

import { useRef } from "react";
import { Card } from "@/components/ui/Card";

function fileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileDropzone({ file, onFile }: { file: File | null; onFile: (f: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = () => inputRef.current?.click();

  return (
    <Card>
      <div
        className="cursor-pointer rounded-lg border border-dashed border-line p-5 text-center hover:border-teal-400/70"
        onClick={pick}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) onFile(dropped);
        }}
      >
        <p className="font-medium">Drag and drop any file here</p>
        <p className="mt-1 text-sm text-muted">or click to browse</p>
        {file ? <p className="mt-3 text-xs text-accent">{file.name} ({fileSize(file.size)})</p> : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) onFile(selected);
        }}
      />
    </Card>
  );
}
