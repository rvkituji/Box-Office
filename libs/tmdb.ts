import { cache } from "react";

export const requestMovieData = async (path: string) => {
  try {
    const apikey = process.env.TMDB_API_KEY?.trim();

    if (!apikey) {
      throw new Error("TMDB_API_KEY is missing");
    }

    const url = new URL(`https://api.themoviedb.org/3/movie/${path}`);

    url.searchParams.set("api_key", apikey);

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 },
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("TMDB authentication details:", {
        httpStatus: response.status,
        tmdbCode: result.status_code,
        message: result.status_message,
      });

      throw new Error(`TMDB ${response.status}: ${result.status_message}`);
    }

    return result;
  } catch (error) {
    console.error("Failed to fetch movie data:", error);
    return null;
  }
};

export const getNowPlayingMovies = cache(async () => {
  const movies = await requestMovieData("now_playing");
  return movies?.results ?? [];
});
