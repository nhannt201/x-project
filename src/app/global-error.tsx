"use client"; // Error boundaries must be Client Components

import ErrorUI from "@/ui/ErrorUI";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error);
  return <ErrorUI reset={reset} />;
}
