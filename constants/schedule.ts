import { SHOWTIMES, hallIds } from "@/constants/hall";

export type ScheduleMovie = {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  genre_ids: number[];
};

export type Screening = {
  movieId: number;
  hall: (typeof hallIds)[number];
  time: string;
};

export function createScreeningSchedule(movies: ScheduleMovie[]): Screening[] {
  return movies.slice(0, 20).map((movie, index) => ({
    movieId: movie.id,
    hall: hallIds[index % hallIds.length],
    time: SHOWTIMES[Math.floor(index / hallIds.length)],
  }));
}

export function getMovieScreening(movieId: number, movies: ScheduleMovie[]) {
  return createScreeningSchedule(movies).find(
    (screening) => screening.movieId === movieId,
  );
}
