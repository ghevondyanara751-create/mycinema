import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface MovieRowProps {
  title: string;
  movies: any[];
}

const MovieRow: React.FC<MovieRowProps> = ({ title, movies }) => {
  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold text-gray-200">{title}</h2>
      <div className="group relative">
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
          {movies.map((movie) => (
            <Link 
              key={movie.id} 
              to={`/movie/${movie.id}`}
              className="relative min-w-[200px] flex-shrink-0 transition-transform duration-300 hover:scale-105 md:min-w-[240px] overflow-hidden rounded-sm"
            >
              <img 
                src={movie.thumbnailUrl} 
                alt={movie.title}
                className="aspect-video w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 transition-opacity duration-300 hover:opacity-100">
                <p className="text-sm font-medium">{movie.title}</p>
              </div>
              
              {/* Progress Bar for Continue Watching */}
              {movie.progress !== undefined && (
                <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-600">
                  <div 
                    className="h-full bg-netflix-red" 
                    style={{ width: `${(movie.progress / (movie.duration_seconds || 3600)) * 100}%` }} 
                  />
                </div>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MovieRow;
