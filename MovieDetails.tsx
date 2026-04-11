import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, query, onSnapshot, orderBy, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Play, Plus, ThumbsUp, Check, Send, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Input } from '../components/ui/input';

const MovieDetails = () => {
  const { id } = useParams();
  const { user, profile, isAdmin } = useAuth();
  const [movie, setMovie] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [isInWatchlist, setIsInWatchlist] = useState(false);

  useEffect(() => {
    const fetchMovie = async () => {
      if (!id) return;
      const docSnap = await getDoc(doc(db, 'content', id));
      if (docSnap.exists()) {
        setMovie({ id: docSnap.id, ...docSnap.data() });
      }
      setLoading(false);
    };
    fetchMovie();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const q = query(collection(db, 'content', id, 'comments'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [id]);

  useEffect(() => {
    if (profile?.watchlist && id) {
      setIsInWatchlist(profile.watchlist.includes(id));
    }
  }, [profile, id]);

  const handleWatchlist = async () => {
    if (!user || !id) return;
    const userRef = doc(db, 'users', user.uid);
    if (isInWatchlist) {
      await updateDoc(userRef, { watchlist: arrayRemove(id) });
    } else {
      await updateDoc(userRef, { watchlist: arrayUnion(id) });
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim() || !id) return;

    try {
      await addDoc(collection(db, 'content', id, 'comments'), {
        userId: user.uid,
        userName: user.displayName,
        userPhoto: user.photoURL,
        text: newComment,
        timestamp: new Date().toISOString()
      });
      setNewComment('');
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-black">Loading...</div>;
  if (!movie) return <div className="h-screen w-full flex items-center justify-center bg-black">Movie not found</div>;

  return (
    <div className="min-h-screen bg-netflix-dark">
      <div className="relative h-[60vh] w-full">
        <img 
          src={movie.thumbnailUrl} 
          alt={movie.title} 
          className="h-full w-full object-cover brightness-50"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-netflix-dark to-transparent" />
      </div>

      <div className="container mx-auto -mt-32 relative z-10 px-4 md:px-12">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-1">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">{movie.title}</h1>
            <div className="flex items-center gap-4 text-sm font-medium text-gray-400 mb-6">
              <span className="text-green-500">98% Match</span>
              <span>{movie.releaseDate?.split('-')[0] || '2024'}</span>
              <span className="border border-gray-500 px-1 text-xs">HD</span>
              <span>{movie.duration}</span>
            </div>
            
            <div className="flex gap-4 mb-8">
              <Link to={`/watch/${movie.id}`}>
                <Button className="bg-white text-black hover:bg-white/80 px-8">
                  <Play className="mr-2 h-5 w-5 fill-current" /> Play
                </Button>
              </Link>
              <Button 
                variant="secondary" 
                onClick={handleWatchlist}
                className="bg-gray-500/50 text-white hover:bg-gray-500/70 rounded-full p-3"
              >
                {isInWatchlist ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              </Button>
              <Button variant="secondary" className="bg-gray-500/50 text-white hover:bg-gray-500/70 rounded-full p-3">
                <ThumbsUp className="h-5 w-5" />
              </Button>
            </div>

            <p className="text-lg text-gray-200 leading-relaxed max-w-3xl mb-8">
              {movie.description}
            </p>

            <div className="space-y-2 text-sm mb-12">
              <p><span className="text-gray-500">Genres:</span> {movie.genres?.join(', ')}</p>
              <p><span className="text-gray-500">Cast:</span> {movie.cast?.join(', ') || 'Various Artists'}</p>
            </div>

            {/* Comments Section */}
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold mb-6">Comments</h2>
              
              {user ? (
                <form onSubmit={handleAddComment} className="flex gap-4 mb-8">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.photoURL || ''} />
                    <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 flex gap-2">
                    <Input 
                      placeholder="Add a comment..." 
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      className="bg-black/40 border-white/20"
                    />
                    <Button type="submit" className="bg-netflix-red">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="mb-8 text-gray-400 italic">Please sign in to leave a comment.</p>
              )}

              <div className="space-y-6">
                {comments.map(comment => (
                  <div key={comment.id} className="flex gap-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={comment.userPhoto} />
                      <AvatarFallback>{comment.userName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-bold text-sm">{comment.userName}</p>
                        <span className="text-xs text-gray-500">
                          {new Date(comment.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">{comment.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
