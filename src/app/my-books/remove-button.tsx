"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { removeFavorite } from "@/app/actions";

export function RemoveButton({ olKey }: { olKey: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleRemove() {
    startTransition(async () => {
      await removeFavorite(olKey);
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleRemove}
      disabled={isPending}
      className="mt-3 w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
    >
      {isPending ? "Removing..." : "Remove"}
    </button>
  );
}
