"use client"; // Error boundaries must be Client Components

import ErrorUI from "@/ui/ErrorUI";

export default function GlobalError({ reset }: { reset: () => void }) {
  return <ErrorUI reset={reset} />;
}
