"use client";

import Image from "next/image";
import { useState, useEffect, useTransition } from "react";
import { saveFavorite, getMyFavoriteKeys } from "@/app/actions";

interface BookResult {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
}

interface SearchResponse {
  docs: BookResult[];
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getMyFavoriteKeys().then((keys) => setSavedKeys(new Set(keys)));
  }, []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(trimmed)}&limit=12`
      );
      const data: SearchResponse = await res.json();
      setResults(data.docs);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function handleSave(book: BookResult) {
    setSavingKey(book.key);
    startTransition(async () => {
      try {
        await saveFavorite({
          title: book.title,
          author: book.author_name?.[0] ?? "Unknown",
          cover_url: book.cover_i
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
            : null,
          ol_key: book.key,
        });
        setSavedKeys((prev) => new Set(prev).add(book.key));
      } catch (err) {
        console.error("Failed to save:", err);
      } finally {
        setSavingKey(null);
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mb-6">
        Search Books
      </h1>

      <form onSubmit={handleSearch} className="flex gap-3 mb-10">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title..."
          className="flex-1 h-11 rounded-lg border border-zinc-300 bg-white px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:ring-zinc-50"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-11 rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {loading && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Loading results...
        </p>
      )}

      {!loading && searched && results.length === 0 && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No results found.
        </p>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
          {results.map((book) => {
            const isSaved = savedKeys.has(book.key);
            const isSaving = savingKey === book.key;

            return (
              <div
                key={book.key}
                className="group flex flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="relative mx-auto mb-3">
                  {book.cover_i ? (
                    <Image
                      src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                      alt={book.title}
                      width={128}
                      height={192}
                      className="h-48 w-32 rounded-md object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex h-48 w-32 items-center justify-center rounded-md bg-zinc-100 text-xs text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
                      No cover
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <p className="text-sm font-medium leading-snug text-zinc-900 line-clamp-2 dark:text-zinc-50">
                    {book.title}
                  </p>
                  {book.author_name && (
                    <p className="mt-1 text-xs text-zinc-500 line-clamp-1 dark:text-zinc-400">
                      {book.author_name[0]}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleSave(book)}
                  disabled={isSaved || isSaving || isPending}
                  className="mt-3 w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed bg-emerald-600 text-white hover:bg-emerald-500 disabled:bg-zinc-200 disabled:text-zinc-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
                >
                  {isSaved ? "Saved" : isSaving ? "Saving..." : "Save"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
