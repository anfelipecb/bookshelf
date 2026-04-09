import Image from "next/image";
import { getMyFavorites } from "@/app/actions";
import { RemoveButton } from "./remove-button";

export default async function MyBooksPage() {
  const favorites = await getMyFavorites();

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          My Books
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Your saved favorites.
        </p>
      </div>

      {favorites.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          You haven&apos;t saved any books yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
          {favorites.map(
            (book: {
              id: number;
              title: string;
              author: string;
              cover_url: string | null;
              ol_key: string;
            }) => (
              <div
                key={book.id}
                className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                {book.cover_url ? (
                  <Image
                    src={book.cover_url}
                    alt={book.title}
                    width={128}
                    height={192}
                    className="mx-auto h-48 w-32 rounded-md object-cover shadow-sm"
                  />
                ) : (
                  <div className="mx-auto flex h-48 w-32 items-center justify-center rounded-md bg-zinc-100 text-xs text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
                    No cover
                  </div>
                )}
                <p className="mt-3 text-sm font-medium leading-snug text-zinc-900 line-clamp-2 dark:text-zinc-50">
                  {book.title}
                </p>
                <p className="mt-1 text-xs text-zinc-500 line-clamp-1 dark:text-zinc-400">
                  {book.author}
                </p>
                <RemoveButton olKey={book.ol_key} />
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
