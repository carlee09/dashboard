export default function RawJson({ data }: { data: unknown }) {
  return (
    <details className="rounded-lg border border-gray-200 bg-slate-950">
      <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-slate-100">
        Raw JSON
      </summary>
      <pre className="max-h-96 overflow-auto border-t border-slate-800 p-3 text-xs leading-relaxed text-slate-200">
        {JSON.stringify(data, null, 2)}
      </pre>
    </details>
  );
}
