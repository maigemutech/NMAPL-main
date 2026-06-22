export default function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="min-h-screen pt-40 px-6 max-w-7xl mx-auto flex flex-col items-center justify-center text-center space-y-8 bg-white">
      <h1 className="text-6xl font-black text-gray-900 tracking-tight">{title}</h1>
      <p className="text-gray-500 max-w-xl text-lg">
        This page is currently under development to ensure the highest standards of quality and luxury for NMA Properties.
      </p>
      <div className="w-16 h-1 bg-emerald-600 rounded-full" />
    </div>
  );
}
