"use client";

import { useCallback, useState } from "react";
import { UploadCloud } from "lucide-react";

export function UploadDropzone({
  accept,
  onFile,
  label,
}: {
  accept?: string;
  onFile: (file: File) => void;
  label: string;
}) {
  const [drag, setDrag] = useState(false);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDrag(false);
      const f = e.dataTransfer.files?.[0];
      if (f) onFile(f);
    },
    [onFile]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
      className={`rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
        drag ? "border-emerald-500 bg-emerald-50/50" : "border-navy-200 bg-white"
      }`}
    >
      <UploadCloud className="mx-auto h-10 w-10 text-navy-400" />
      <p className="mt-3 text-sm font-medium text-navy-800">{label}</p>
      <p className="mt-1 text-xs text-navy-500">Drag & drop or choose a file</p>
      <label className="mt-4 inline-flex cursor-pointer items-center rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800">
        Browse
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />
      </label>
    </div>
  );
}
