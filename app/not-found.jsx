import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100vh] px-4 text-center">
      <h1 className="text-6xl font-bold gradient-title mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>

      <Link
        href="/"
        className="group inline-flex items-center gap-2 bg-green-600 text-white font-medium px-6 py-3 rounded-full mt-6
        transition-all duration-300 hover:bg-green-700 hover:shadow-lg hover:scale-105"
      >
        <span className="transition-all duration-300 group-hover:-translate-x-1">
          ←
        </span>
        <span className="transition-all duration-300 group-hover:translate-x-1">
          Return Home
        </span>
      </Link>
    </div>
  );
}
