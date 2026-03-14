export default function Charts({ data }) {
  if (!data?.length) return null;
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Overview</h3>
      <div className="h-48 flex items-end gap-2">
        {data.slice(0, 7).map((item, i) => (
          <div
            key={i}
            className="flex-1 bg-primary/70 rounded-t min-h-[4px]"
            style={{ height: `${Math.max(4, (item.value / Math.max(...data.map((d) => d.value), 1)) * 100)}%` }}
            title={`${item.label}: ${item.value}`}
          />
        ))}
      </div>
      <div className="flex gap-2 mt-2 flex-wrap">
        {data.map((item, i) => (
          <span key={i} className="text-xs text-gray-500 dark:text-gray-400">
            {item.label}: {item.value}
          </span>
        ))}
      </div>
    </div>
  );
}
