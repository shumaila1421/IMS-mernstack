// Har popup ka common dhancha (dhundla background + white box + title + X button).
// Pehle ye 10 files mein copy-paste tha.
//
// Props:
//   title   -> upar likha hua heading
//   onClose -> X button dabane par kya ho
//   size    -> "md" (default) ya "lg" (bara, jaise invoice)
//   children -> modal ke andar ka content (form wagaira)
const sizes = {
  md: "max-w-lg",
  lg: "max-w-2xl",
};

export default function Modal({ title, onClose, size = "md", children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        className={`max-h-[90vh] w-full ${sizes[size]} overflow-y-auto rounded-xl bg-white p-6 shadow-xl`}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-2xl text-gray-500 hover:text-gray-800"
          >
            &times;
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
