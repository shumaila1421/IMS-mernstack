// Page ke upar heading + (optional) description + (optional) "Add" button.
// actionText na do to button nahi dikhega (jaise staff ke liye).
export default function PageHeader({
  title,
  description,
  actionText,
  onAction,
}) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>

      {actionText && (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
