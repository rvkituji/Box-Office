import Image from "next/image";
import Link from "next/link";
import MovieInfo from "./MovieInfo";
import MovieCast from "./MovieCast";
import MovieTrailer from "./MovieTrailer";

type MovieHeroProps = {
  movie: {
    id: number;
    title: string;
    backdrop_path: string | null;
    poster_path: string | null;
    vote_average: number;
    runtime: number;
    genres: {
      id: number;
      name: string;
    }[];
    overview: string;
    hall: string;
    credits?: {
      cast: {
        id: number;
        name: string;
      }[];
    };
    videos?: {
      results: {
        key: string;
        site: string;
        type: string;
        name: string;
      }[];
    };
  };
};

export default function MovieHero({ movie }: MovieHeroProps) {
  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : null;

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;

  return (
    <section className="relative min-h-[700px] overflow-hidden bg-[#090909]">
      {backdropUrl && (
        <Image
          src={backdropUrl}
          alt={movie.title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      )}

      <div className="absolute inset-0 bg-black/65" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-black/60" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-black/20 to-black/40" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-8 sm:px-8">
        <Link
          href="/"
          className="flex w-fit items-center gap-3 text-sm text-white/70 transition hover:text-white"
        >
          <span className="text-xl">←</span>
          Back to movies
        </Link>
      </div>

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-start gap-10 px-4 pb-24 pt-16 sm:px-8 md:flex-row md:items-end md:gap-[54px]">
        <div className="relative aspect-[2/3] w-[238px] shrink-0 overflow-hidden rounded-[18px] bg-[#171717]">
          {posterUrl && (
            <Image
              src={posterUrl}
              alt={`${movie.title} poster`}
              fill
              sizes="238px"
              className="object-cover"
            />
          )}
        </div>

        <div className="max-w-[900px] flex-1 pb-3">
          <span className="inline-block rounded-full border border-white/40 px-3 py-1 text-xs font-semibold tracking-wider text-white">
            {movie.hall.toUpperCase()}
          </span>

          <h1 className="mt-7 text-4xl font-bold leading-[1.08] tracking-tight text-white md:text-6xl lg:text-[76px]">
            {movie.title}
          </h1>

          <MovieInfo
            vote_average={movie.vote_average}
            runtime={movie.runtime}
            genres={movie.genres}
            overview={movie.overview}
          />

          <MovieCast cast={movie.credits?.cast ?? []} />

          <MovieTrailer videos={movie.videos ?? { results: [] }} />
        </div>
      </div>
    </section>
  );
}
