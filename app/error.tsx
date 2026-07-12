"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="text-center py-24">
      <p className="text-lg font-medium">Something went wrong</p>
      <p className="text-sm mt-1 text-zinc-500">
        The rankings couldn&apos;t be loaded. This is usually temporary.
      </p>
      <button
        onClick={() => unstable_retry()}
        className="mt-6 px-4 py-1.5 rounded text-sm font-medium bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
