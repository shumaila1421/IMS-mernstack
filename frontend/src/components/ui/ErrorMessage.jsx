export default function ErrorMessage({ message }) {
  return (
    <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
      {message}
    </div>
  );
}
