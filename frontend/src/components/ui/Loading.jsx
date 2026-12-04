export default function Loading({ text = "Loading..." }) {
  return (
    <div className="flex justify-center py-16">
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
}
