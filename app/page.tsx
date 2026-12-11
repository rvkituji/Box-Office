import Header from "@/components/layout/Header";
import FeaturedMovie from "@/components/home/FeaturedMovie";
import MovieSection from "@/components/movies/MovieSection";
import { getNowPlayingMovies } from "@/libs/tmdb";
import Footer from "@/components/layout/Footer";

export default async function Homepage() {
  const movies = await getNowPlayingMovies();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <FeaturedMovie movie={movies[0]} />

      <MovieSection movies={movies} />

{/* end uldsen hesgiig bicne */}

      <Footer />
    </main>
  );
}
