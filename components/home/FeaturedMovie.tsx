import { GENRES } from "@/constants/genres";

type FeaturedMovieProps = {
  movie?: {
    id: number;
    title: string;
    backdrop_path: string | null;
    vote_average: number;
    overview: string;
    genre_ids: number[];
  };
};

export default function FeaturedMovie({ movie }: FeaturedMovieProps) {
  if (!movie) {
    return null;
  }

  const genres = (movie.genre_ids ?? [])
    .map((id) => GENRES[id])
    .filter(Boolean)
    .slice(0, 3);

  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : "";

  return (
    <section className="relative isolate mx-auto mt-3 min-h-[400px] max-w-7xl overflow-hidden bg-neutral-900 text-white sm:mt-6 sm:min-h-[496px] sm:w-11/12 sm:rounded-3xl">
      {backdropUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${backdropUrl}")` }}
        />
      )}

      <div className="absolute inset-0 bg-linear-to-r from-neutral-950 via-neutral-950/70 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-transparent to-transparent" />

      <div className="relative flex min-h-[400px] max-w-3xl flex-col items-start justify-end px-5 py-10 sm:min-h-[496px] sm:px-12 sm:py-16 lg:px-16">
        <div className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-stone-100">
          <span className="h-0.5 w-8 bg-red-800" />
          Featured screening
        </div>

        <h2 className="max-w-2xl text-4xl font-black leading-none tracking-tighter sm:text-6xl md:text-7xl">
          {movie.title}
        </h2>

        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-zinc-300">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="text-stone-200"
          >
            <path d="M12 2l2.9 6.3 6.9.8-5.1 4.8 1.3 6.9L12 17.3l-6 3.5 1.3-6.9-5.1-4.8 6.9-.8L12 2z" />
          </svg>

          <span className="font-semibold text-white">
            {movie.vote_average.toFixed(1)}
          </span>

          {genres.length > 0 && (
            <>
              <span className="text-zinc-400">|</span>
              <span>{genres.join(" · ")}</span>
            </>
          )}
        </div>

        <p className="mt-5 line-clamp-3 max-w-lg text-sm leading-6 text-zinc-300 sm:leading-7">
          {movie.overview || "No description available."}
        </p>

        <div className="mt-8 flex w-full flex-wrap gap-3">
          <a
            href={`/movie/${movie.id}`}
            className="flex h-12 w-[174px] shrink-0 items-center justify-around rounded-[10px] border border-black bg-[#82181A] transition hover:bg-[#991B1B]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3" />
              <path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z" />
            </svg>

            <span className="text-sm font-semibold">Get tickets</span>

            <span aria-hidden="true">→</span>
          </a>

          <a
            href="#now-showing"
            className="flex h-12 w-[170px] shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#FFFFFF33] bg-[#FFFFFF0D] transition hover:bg-[#FFFFFF1A]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 2v3" />
              <path d="M16 2v3" />
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M8 13h.01" />
              <path d="M12 13h.01" />
              <path d="M16 13h.01" />
            </svg>

            <span className="whitespace-nowrap text-sm font-medium">
              Browse lineup
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
