"use client";

import { useMemo, useState } from "react";
import MovieGrid from "@/components/movies/MovieGrid";
import MovieFilters from "@/components/movies/MovieFilters";
import { createScreeningSchedule } from "@/constants/schedule";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  genre_ids: number[];
};

type MovieSectionProps = {
  movies: Movie[];
};

const halls = ["Hall A", "Hall B", "Hall C", "Hall D", "Hall E"];

export default function MovieSection({ movies }: MovieSectionProps) {
  const [selectedHall, setSelectedHall] = useState("All halls");
  const [search, setSearch] = useState("");

  const moviesWithHalls = useMemo(() => {
    const schedule = createScreeningSchedule(movies);

    return movies.map((movie) => {
      const screening = schedule.find((item) => item.movieId === movie.id);

      return {
        ...movie,
        hall: screening ? `Hall ${screening.hall}` : "Unassigned",
        time: screening?.time ?? "",
      };
    });
  }, [movies]);

  const filteredMovies = moviesWithHalls.filter((movie) => {
    const matchesHall =
      selectedHall === "All halls" || movie.hall === selectedHall;

    const matchesSearch = movie.title
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesHall && matchesSearch;
  });

  return (
    <section
      id="now-showing"
      className="mx-auto max-w-7xl px-4 py-12 sm:w-11/12 sm:px-0 sm:py-16"
    >
      <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              Now showing
            </h2>

            <span className="mt-[10px] font-[600] text-muted-foreground">
              {filteredMovies.length} movies
            </span>
          </div>
        </div>

        <div className="flex h-12 w-full items-center gap-3 rounded-[22px] border border-border bg-card px-4 sm:w-[280px] lg:w-[340px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-muted-foreground"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Find your next movie..."
            className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <MovieFilters
        selectedHall={selectedHall}
        onHallChange={setSelectedHall}
      />

      <div className="mb-6 border-b border-border" />

      <MovieGrid movies={filteredMovies} />
    </section>
  );
}
