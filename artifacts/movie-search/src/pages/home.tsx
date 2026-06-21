import { useState } from "react";
import { Search, X, Film, AlertCircle, TrendingUp, LayoutGrid } from "lucide-react";
import { useSearchMovies, getSearchMoviesQueryKey, useGetTrendingMovies } from "@workspace/api-client-react";
import type { SearchMoviesType } from "@workspace/api-client-react/src/generated/api.schemas";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MovieCard from "@/components/movie-card";
import MovieDialog from "@/components/movie-dialog";
import { Skeleton } from "@/components/ui/skeleton";

const GENRES = [
  { label: "Action",    query: "action" },
  { label: "Sci-Fi",   query: "sci-fi" },
  { label: "Adventure",query: "adventure" },
  { label: "Drama",    query: "drama" },
  { label: "Crime",    query: "crime" },
  { label: "Thriller", query: "thriller" },
  { label: "Nolan",    query: "nolan" },
  { label: "Marvel",   query: "avengers" },
];

export default function Home() {
  const { data: trendingData, isLoading: trendingLoading } = useGetTrendingMovies();

  const [searchInput, setSearchInput] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [searchVersion, setSearchVersion] = useState(0);
  const [page, setPage] = useState(1);
  const [searchType, setSearchType] = useState<SearchMoviesType | "all">("all");
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);
  const [activeGenre, setActiveGenre] = useState<string | null>(null);

  const { data, isLoading, isError } = useSearchMovies(
    {
      query: submittedQuery,
      page,
      type: searchType === "all" ? undefined : searchType,
    },
    {
      query: {
        enabled: !!submittedQuery,
        queryKey: [
          ...getSearchMoviesQueryKey({
            query: submittedQuery,
            page,
            type: searchType === "all" ? undefined : searchType,
          }),
          searchVersion,
        ],
        staleTime: 0,
      },
    }
  );

  const triggerSearch = (query: string) => {
    setSubmittedQuery(query);
    setPage(1);
    setSearchVersion((v) => v + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    setActiveGenre(null);
    triggerSearch(trimmed);
  };

  const handleGenreClick = (genre: { label: string; query: string }) => {
    setActiveGenre(genre.label);
    setSearchInput("");
    triggerSearch(genre.query);
  };

  const handleClear = () => {
    setSearchInput("");
    setSubmittedQuery("");
    setActiveGenre(null);
    setPage(1);
  };

  const totalResults = parseInt(data?.totalResults || "0", 10);
  const totalPages = Math.ceil(totalResults / 10);

  const resultsLabel = activeGenre
    ? `Genre: ${activeGenre}`
    : `Results for "${submittedQuery}"`;

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-background selection:bg-primary/30">
      {/* Header / Search Area */}
      <header className="sticky top-0 z-30 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl pt-safe">
        <div className="max-w-6xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Film className="w-6 h-6 text-primary" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
              Cine<span className="text-primary">Search</span>
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search for movies, series, episodes..."
                className="w-full pl-10 pr-10 h-12 bg-card border-border/50 focus-visible:ring-primary text-base rounded-xl"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                data-testid="input-search"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="button-clear-search"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <Select
                value={searchType}
                onValueChange={(val) => {
                  setSearchType(val as SearchMoviesType | "all");
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-12 w-full sm:w-[140px] bg-card border-border/50 rounded-xl">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/50 bg-popover/95 backdrop-blur-xl">
                  <SelectItem value="all">All types</SelectItem>
                  <SelectItem value="movie">Movies</SelectItem>
                  <SelectItem value="series">Series</SelectItem>
                  <SelectItem value="episode">Episodes</SelectItem>
                </SelectContent>
              </Select>

              <Button
                type="submit"
                className="h-12 px-6 rounded-xl font-medium bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={!searchInput.trim()}
                data-testid="button-submit-search"
              >
                Search
              </Button>
            </div>
          </form>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 flex flex-col">
        {!submittedQuery ? (
          <div className="flex flex-col gap-8 animate-in fade-in duration-500">
            {/* Hero tagline */}
            <div className="flex flex-col items-center text-center pt-2">
              <div className="w-14 h-14 bg-card rounded-full flex items-center justify-center mb-4 shadow-[0_0_40px_-10px_rgba(225,29,72,0.4)]">
                <Film className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-1">Find your next watch</h2>
              <p className="text-muted-foreground text-sm max-w-sm">
                Search millions of movies and shows — or jump straight into a genre below.
              </p>
            </div>

            {/* Genre filter bar */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <LayoutGrid className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                  Browse by Genre
                </h3>
              </div>
              <div className="flex gap-2 flex-wrap">
                {GENRES.map((genre) => (
                  <button
                    key={genre.label}
                    onClick={() => handleGenreClick(genre)}
                    className="px-4 py-2 rounded-full text-sm font-medium border border-border/50 bg-card/60 text-muted-foreground hover:border-primary/60 hover:text-primary hover:bg-primary/10 transition-all duration-200 active:scale-95"
                    data-testid={`genre-pill-${genre.label.toLowerCase()}`}
                  >
                    {genre.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Trending section */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                  Now Trending
                </h3>
              </div>

              {trendingLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex flex-col gap-2">
                      <Skeleton className="w-full aspect-[2/3] rounded-xl" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : trendingData?.movies && trendingData.movies.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {trendingData.movies.map((movie, idx) => (
                    <MovieCard
                      key={`trending-${movie.imdbID}-${idx}`}
                      movie={movie}
                      onClick={() => setSelectedMovieId(movie.imdbID)}
                    />
                  ))}
                </div>
              ) : null}
            </section>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="w-full aspect-[2/3] rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : isError || data?.Response === "False" ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
            <AlertCircle className="w-12 h-12 text-destructive mb-4" />
            <h2 className="text-xl font-bold mb-2">No results found</h2>
            <p className="text-muted-foreground mb-6">
              {activeGenre
                ? `No ${activeGenre} titles found in the current library.`
                : `We couldn't find anything matching "${submittedQuery}". Try different keywords.`}
            </p>
            <Button variant="outline" onClick={handleClear} className="rounded-xl">
              Back to home
            </Button>
          </div>
        ) : data?.Search && data.Search.length > 0 ? (
          <div className="flex flex-col gap-8">
            {/* Results header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                {activeGenre && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary text-xs font-semibold uppercase tracking-wider">
                    <LayoutGrid className="w-3 h-3" />
                    {activeGenre}
                  </span>
                )}
                <span className="text-sm text-muted-foreground">
                  <strong className="text-foreground">{data.totalResults}</strong> {activeGenre ? "titles" : `results for "${submittedQuery}"`}
                </span>
              </div>
              <button
                onClick={handleClear}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                <X className="w-3 h-3" /> Clear
              </button>
            </div>

            {/* Genre quick-switch pills (shown while viewing results) */}
            <div className="flex gap-2 flex-wrap -mt-4">
              {GENRES.map((genre) => (
                <button
                  key={genre.label}
                  onClick={() => handleGenreClick(genre)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 active:scale-95 ${
                    activeGenre === genre.label
                      ? "border-primary bg-primary/20 text-primary"
                      : "border-border/50 bg-card/60 text-muted-foreground hover:border-primary/60 hover:text-primary hover:bg-primary/10"
                  }`}
                >
                  {genre.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {data.Search.map((movie, idx) => (
                <MovieCard
                  key={`${movie.imdbID}-${idx}`}
                  movie={movie}
                  onClick={() => setSelectedMovieId(movie.imdbID)}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-8 pt-8 border-t border-border/30">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-lg bg-card/50"
                  data-testid="button-prev-page"
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page <strong className="text-foreground">{page}</strong> of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="rounded-lg bg-card/50"
                  data-testid="button-next-page"
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </main>

      <MovieDialog
        movieId={selectedMovieId}
        onClose={() => setSelectedMovieId(null)}
      />
    </div>
  );
}
