import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useGetMovie, getGetMovieQueryKey } from "@workspace/api-client-react";
import { Loader2, Star, Clock, Calendar, Globe, Award, Clapperboard, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface MovieDialogProps {
  movieId: string | null;
  onClose: () => void;
}

export default function MovieDialog({ movieId, onClose }: MovieDialogProps) {
  const { data: movie, isLoading, isError } = useGetMovie(
    movieId || "", 
    {
      query: {
        enabled: !!movieId,
        queryKey: getGetMovieQueryKey(movieId || ""),
      }
    }
  );

  return (
    <Dialog open={!!movieId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden bg-card/95 backdrop-blur-2xl border-border/50 shadow-2xl gap-0 rounded-2xl sm:rounded-3xl max-h-[90dvh] flex flex-col">
        {/* Hidden title for screen readers */}
        <DialogTitle className="sr-only">
          {movie?.Title || "Movie Details"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Detailed information about the selected movie.
        </DialogDescription>

        {isLoading ? (
          <div className="w-full h-64 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <div className="w-full h-64 flex flex-col items-center justify-center text-center p-6">
            <p className="text-destructive font-medium mb-2">Failed to load movie details.</p>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        ) : movie ? (
          <div className="flex flex-col md:flex-row overflow-y-auto overflow-x-hidden">
            {/* Poster Sidebar */}
            <div className="w-full md:w-2/5 shrink-0 bg-muted relative">
              {movie.Poster && movie.Poster !== "N/A" ? (
                <img 
                  src={movie.Poster} 
                  alt={movie.Title} 
                  className="w-full h-full object-cover object-center aspect-[2/3] md:aspect-auto md:absolute inset-0"
                />
              ) : (
                <div className="w-full h-full aspect-[2/3] md:absolute inset-0 flex items-center justify-center bg-secondary/50">
                  <span className="text-muted-foreground text-sm uppercase tracking-widest">No Poster</span>
                </div>
              )}
              {/* Desktop Gradient Fade into content */}
              <div className="hidden md:block absolute inset-y-0 right-0 w-16 bg-gradient-to-r from-transparent to-card/95 pointer-events-none" />
              {/* Mobile Gradient Fade */}
              <div className="block md:hidden absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-card/95 to-transparent pointer-events-none" />
            </div>

            {/* Content Area */}
            <div className="p-6 md:p-8 flex-1 flex flex-col gap-6 relative z-10 -mt-6 md:mt-0 bg-card/95 md:bg-transparent rounded-t-3xl md:rounded-none backdrop-blur-md md:backdrop-blur-none">
              
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">{movie.Type}</Badge>
                  {movie.Rated && movie.Rated !== "N/A" && (
                    <Badge variant="secondary" className="bg-secondary/50">{movie.Rated}</Badge>
                  )}
                  {movie.Year && (
                    <Badge variant="secondary" className="bg-secondary/50">{movie.Year}</Badge>
                  )}
                </div>
                
                <h2 className="text-2xl md:text-4xl font-bold text-foreground leading-tight">
                  {movie.Title}
                </h2>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground">
                  {movie.imdbRating && movie.imdbRating !== "N/A" && (
                    <div className="flex items-center gap-1.5 text-amber-500">
                      <Star className="w-4 h-4 fill-amber-500" />
                      <span className="text-foreground">{movie.imdbRating}</span>
                      <span className="text-xs opacity-60 font-normal">({movie.imdbVotes})</span>
                    </div>
                  )}
                  {movie.Runtime && movie.Runtime !== "N/A" && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>{movie.Runtime}</span>
                    </div>
                  )}
                  {movie.Released && movie.Released !== "N/A" && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>{movie.Released}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="w-full h-px bg-border/40" />

              <div className="flex flex-col gap-4 text-sm md:text-base">
                {movie.Genre && movie.Genre !== "N/A" && (
                  <p className="text-primary font-medium">{movie.Genre}</p>
                )}
                
                <p className="text-foreground/90 leading-relaxed">
                  {movie.Plot !== "N/A" ? movie.Plot : "No plot available."}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                  {movie.Director && movie.Director !== "N/A" && (
                    <div>
                      <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Director</span>
                      <span className="font-medium text-foreground/90">{movie.Director}</span>
                    </div>
                  )}
                  {movie.Writer && movie.Writer !== "N/A" && (
                    <div>
                      <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Writer</span>
                      <span className="font-medium text-foreground/90">{movie.Writer}</span>
                    </div>
                  )}
                  {movie.Actors && movie.Actors !== "N/A" && (
                    <div className="sm:col-span-2">
                      <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Cast</span>
                      <span className="font-medium text-foreground/90">{movie.Actors}</span>
                    </div>
                  )}
                </div>

                {(movie.Awards && movie.Awards !== "N/A") && (
                  <div className="mt-4 p-4 rounded-xl bg-accent/5 border border-accent/10 flex items-start gap-3">
                    <Award className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    <p className="text-sm text-accent-foreground/80">{movie.Awards}</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
