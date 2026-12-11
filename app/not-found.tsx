export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-6xl font-bold">404</h1>

      <p className="text-lg text-gray-500">
        Oops! The page you're looking for doesn't exist.
      </p>

      <a
        href="/"
        className="rounded-lg bg-black px-6 py-3 text-white"
      >
        Back to Home
      </a>
    </main>
  );
}