import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, where, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Play, Info } from 'lucide-react';
import { Button } from '../components/ui/button';
import MovieRow from '../components/MovieRow';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';

const Home = () => {
  const [featured, setFeatured] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [continueWatching, setContinueWatching] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, profile } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const contentRef = collection(db, 'content');
        const q = query(contentRef, limit(20));
        const snapshot = await getDocs(q);
        const allContent = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        if (allContent.length > 0) {
          setFeatured(allContent[Math.floor(Math.random() * allContent.length)]);
        }

        // Handle Continue Watching
        if (profile?.continueWatching) {
          const cwList = profile.continueWatching
            .map((item: any) => {
              const movie = allContent.find(m => m.id === item.movieId);
              return movie ? { ...movie, progress: item.progress } : null;
            })
            .filter(Boolean);
          setContinueWatching(cwList);
        }

        const genres = ['Action', 'Drama', 'Comedy', 'Sci-Fi', 'Horror'];
        const categorized = genres.map(genre => ({
          title: genre,
          movies: allContent.filter((m: any) => m.genres?.includes(genre))
        })).filter(cat => cat.movies.length > 0);

        setCategories(categorized);
      } catch (error) {
        console.error("Error fetching content:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-black">Loading...</div>;

  return (
    <div className="relative">
      {/* Hero Section */}
      {featured && (
        <div className="relative h-[80vh] w-full overflow-hidden">
          <img 
            src={featured.thumbnailUrl} 
            alt={featured.title}
            className="h-full w-full object-cover brightness-50"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-netflix-dark via-transparent to-black/30" />
          
          <div className="absolute bottom-20 left-4 max-w-2xl md:left-12">
            <h1 className="mb-4 text-4xl font-bold md:text-6xl">{featured.title}</h1>
            <p className="mb-6 line-clamp-3 text-lg text-gray-200">{featured.description}</p>
            <div className="flex gap-4">
              <Link to={`/watch/${featured.id}`}>
                <Button className="bg-white px-8 text-black hover:bg-white/80">
                  <Play className="mr-2 h-5 w-5 fill-current" />
                  Play
                </Button>
              </Link>
              <Link to={`/movie/${featured.id}`}>
                <Button variant="secondary" className="bg-gray-500/50 px-8 text-white hover:bg-gray-500/70">
                  <Info className="mr-2 h-5 w-5" />
                  More Info
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Rows */}
      <div className="relative -mt-32 space-y-8 px-4 md:px-12">
        {continueWatching.length > 0 && (
          <MovieRow title="Continue Watching" movies={continueWatching} />
        )}
        {categories.map((cat, idx) => (
          <MovieRow key={idx} title={cat.title} movies={cat.movies} />
        ))}
        
        {/* Fallback if no content */}
        {categories.length === 0 && (
          <div className="py-20 text-center">
            <h2 className="text-2xl font-bold">No content found</h2>
            <p className="text-gray-400">Add some movies in the Admin Panel to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
