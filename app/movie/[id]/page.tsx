import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MovieHero from "@/components/movies/details/MovieHero";
import BookingSection from "@/components/movies/details/BookingSection";

import { requestMovieData, getNowPlayingMovies } from "@/libs/tmdb";
import { createScreeningSchedule } from "@/constants/schedule";

type MoviePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  const movie = await requestMovieData(id);

  return {
    title: movie ? `${movie.title} | Box Office` : "Movie | Box Office",
  };
}

async function MovieContent({ params }: MoviePageProps) {
  const { id } = await params;

  const [movie, nowPlayingMovies] = await Promise.all([
    requestMovieData(`${id}?append_to_response=credits,videos`),
    getNowPlayingMovies(),
  ]);

  if (!movie) {
    notFound();
  }

  const schedule = createScreeningSchedule(nowPlayingMovies);

  const screening = schedule.find((item) => item.movieId === movie.id) ?? null;

  const movieWithHall = {
    ...movie,
    hall: screening ? `Hall ${screening.hall}` : "No screening",
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <MovieHero movie={movieWithHall} />

      <BookingSection
        screening={screening}
        movieTitle={movie.title}
        moviePoster={movie.poster_path}
      />

      <Footer />
    </main>
  );
}

export default function MoviePage({ params }: MoviePageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background text-foreground">
          <Header />
          <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
            Loading movie...
          </div>
        </main>
      }
    >
      <MovieContent params={params} />
    </Suspense>
  );
}
