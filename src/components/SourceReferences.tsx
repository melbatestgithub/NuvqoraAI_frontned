import { FileText, BookOpen } from "lucide-react";
import type { GuestSource } from "../api/guest";

interface SourceReferencesProps {
  sources?: GuestSource[];
}

export default function SourceReferences({
  sources = [],
}: SourceReferencesProps) {
  if (sources.length === 0) return null;

  return (
    <div className="mt-3 max-w-xl rounded-xl border border-violet-100 bg-violet-50/60 p-3">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-violet-800">
        <BookOpen size={14} />
        Sources used by Kady
      </div>

      <div className="space-y-2">
        {sources.map((source, index) => (
          <div
            key={source.chunk_id || `${source.document_id}-${index}`}
            className="flex items-start gap-2 rounded-lg bg-white p-2.5"
          >
            <FileText
              size={15}
              className="mt-0.5 shrink-0 text-violet-500"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-800">
                {source.document_title}
              </p>

              {source.filename && (
                <p className="mt-0.5 truncate text-[11px] text-slate-400">
                  {source.filename}
                </p>
              )}
            </div>

            <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700">
              {(source.similarity * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}