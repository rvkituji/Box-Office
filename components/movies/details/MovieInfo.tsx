type MovieInfoProps = {
  vote_average: number;
  runtime: number;
  genres: { id: number; name: string }[];
  overview: string;
};

export default function MovieInfo({
  vote_average,
  runtime,
  genres,
  overview,
}: MovieInfoProps) {
  return (
    <div className="mt-6 space-y-7 text-white">
      <div className="flex flex-wrap items-center gap-4 text-sm text-white/80">
        <div className="flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5z" />
          </svg>
          <span>{vote_average.toFixed(1)}</span>
        </div>

        <span className="text-white/40">|</span>

        <div className="flex items-center gap-2">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span>{runtime} min</span>
        </div>

        <span className="text-white/40">|</span>

        <div className="flex flex-wrap gap-1">
          {genres.map((genre, index) => (
            <span key={genre.id}>
              {genre.name}
              {index !== genres.length - 1 && " · "}
            </span>
          ))}
        </div>
      </div>

      <p className="max-w-[900px] text-[16px] leading-[38px] text-white/80">
        {overview}
      </p>
    </div>
  );
}
