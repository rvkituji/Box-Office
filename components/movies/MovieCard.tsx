import { GENRES } from "@/constants/genres";

type MovieCardProps = {
  movie: {
    id: number;
    title: string;
    poster_path: string | null;
    vote_average: number;
    genre_ids: number[];
    hall: string;
    time: string;
  };
};

export default function MovieCard({ movie }: MovieCardProps) {
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;

  const genres = (movie.genre_ids ?? [])
    .map((id) => GENRES[id])
    .filter(Boolean)
    .slice(0, 2);

  return (
    <article className="group min-w-0 overflow-hidden rounded-xl border border-[#E5E5E5] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#171717] hover:shadow-lg dark:border-[#171717] dark:bg-[#171717] dark:hover:border-white">
      <a
        href={`/movie/${movie.id}`}
        className="relative block aspect-[2/3] overflow-hidden bg-neutral-200 dark:bg-neutral-800"
      >
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={movie.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-500 dark:text-zinc-400">
            No poster available
          </div>
        )}

        <div className="absolute left-3 top-3 rounded-md bg-black/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {movie.hall}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center">
          <div className="flex items-center gap-1 rounded-md bg-black/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="text-[#E7E5E4]"
            >
              <path d="M12 2l2.9 6.3 6.9.8-5.1 4.8 1.3 6.9L12 17.3l-6 3.5 1.3-6.9-5.1-4.8 6.9-.8L12 2z" />
            </svg>

            {movie.vote_average.toFixed(1)}
          </div>

          <div className="ml-auto flex size-8 items-center justify-center rounded-full bg-white text-[#171717] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </div>
        </div>
      </a>

      <div className="p-3 sm:p-4">
        <h3 className="line-clamp-1 text-sm font-medium text-foreground sm:text-base">
          {movie.title}
        </h3>

        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
          {genres.length > 0 ? genres.join(" · ") : "Genre unavailable"}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-dashed border-border pt-3">
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
            Daily
          </span>

          <span className="text-xs font-semibold text-muted-foreground">
            {movie.time || "No screening"}
          </span>
        </div>
      </div>
    </article>
  );
}
