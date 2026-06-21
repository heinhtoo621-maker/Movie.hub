import { Film, Image as ImageIcon } from "lucide-react";
import type { Movie } from "@workspace/api-client-react/src/generated/api.schemas";
import { Badge } from "@/components/ui/badge";

interface MovieCardProps {
  movie: Movie;
  onClick: () => void;
}

export default function MovieCard({ movie, onClick }: MovieCardProps) {
  const hasPoster = movie.Poster && movie.Poster !== "N/A";

  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col text-left outline-none rounded-xl overflow-hidden bg-card/30 border border-border/30 transition-all duration-300 hover:border-primary/50 hover:shadow-[0_0_30px_-10px_rgba(225,29,72,0.3)] hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-primary"
      data-testid={`card-movie-${movie.imdbID}`}
    >
      <div className="w-full aspect-[2/3] bg-muted relative overflow-hidden">
        {hasPoster ? (
          <img
            src={movie.Poster}
            alt={`Poster for ${movie.Title}`}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-card text-muted-foreground gap-2">
            <ImageIcon className="w-10 h-10 opacity-20" />
            <span className="text-xs font-medium uppercase tracking-wider opacity-50">No Poster</span>
          </div>
        )}
        
        {/* Subtle gradient overlay at the bottom for better text contrast if we wanted text inside, but here we place it below */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        
        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="bg-black/70 backdrop-blur-md text-[10px] font-semibold tracking-wider text-white border-none shadow-sm">
            {movie.Type}
          </Badge>
        </div>
      </div>

      <div className="p-3 sm:p-4 flex flex-col gap-1 w-full bg-card/80 backdrop-blur-sm border-t border-border/30">
        <h3 className="font-semibold text-sm sm:text-base text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {movie.Title}
        </h3>
        <span className="text-xs sm:text-sm text-muted-foreground font-medium">
          {movie.Year}
        </span>
      </div>
    </button>
  );
}
