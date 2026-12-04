// Jab search ya filter se koi row na mile, ya list khali ho.
// actionText aur onAction do to neeche button bhi aa jata hai (jaise "Clear filters").
export default function EmptyState({
  title = "Nothing here yet",
  text,
  actionText,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-gray-200 bg-white py-14 text-center text-gray-500">
      <div>
        <p className="text-lg font-medium text-gray-700">{title}</p>
        {text && <p className="mt-1 text-sm">{text}</p>}
      </div>

      {actionText && (
        <button
          type="button"
          onClick={onAction}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
