import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX, Maximize, Settings } from 'lucide-react';
import { Button } from '../components/ui/button';

const Watch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [movie, setMovie] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchMovie = async () => {
      if (!id) return;
      const docSnap = await getDoc(doc(db, 'content', id));
      if (docSnap.exists()) {
        const movieData = { id: docSnap.id, ...docSnap.data() };
        setMovie(movieData);
        
        // Check for saved progress
        if (profile?.continueWatching) {
          const saved = profile.continueWatching.find((item: any) => item.movieId === id);
          if (saved && videoRef.current) {
            videoRef.current.currentTime = saved.progress;
          }
        }
      }
      setLoading(false);
    };
    fetchMovie();
  }, [id, profile]);

  // Save progress every 10 seconds
  useEffect(() => {
    if (!user || !id || !videoRef.current) return;

    const saveProgress = async () => {
      if (!videoRef.current) return;
      const currentTime = videoRef.current.currentTime;
      
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const currentContinueWatching = userSnap.data().continueWatching || [];
        const existing = currentContinueWatching.find((item: any) => item.movieId === id);
        
        const newItem = {
          movieId: id,
          progress: currentTime,
          timestamp: new Date().toISOString()
        };

        let updatedList = currentContinueWatching;
        if (existing) {
          updatedList = currentContinueWatching.map((item: any) => 
            item.movieId === id ? newItem : item
          );
        } else {
          updatedList = [newItem, ...currentContinueWatching].slice(0, 20);
        }

        await updateDoc(userRef, { continueWatching: updatedList });
      }
    };

    const interval = setInterval(saveProgress, 10000);
    return () => clearInterval(interval);
  }, [user, id]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const time = (Number(e.target.value) / 100) * videoRef.current.duration;
      videoRef.current.currentTime = time;
      setProgress(Number(e.target.value));
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoRef.current.parentElement?.requestFullscreen();
      }
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
  };

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-black">Loading...</div>;
  if (!movie) return <div className="h-screen w-full flex items-center justify-center bg-black">Movie not found</div>;

  return (
    <div 
      className="h-screen w-screen bg-black overflow-hidden relative group"
      onMouseMove={handleMouseMove}
    >
      {/* Top Bar */}
      <div className={`absolute top-0 left-0 w-full p-8 z-50 flex items-center gap-4 transition-opacity duration-500 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        <Button variant="ghost" onClick={() => navigate(-1)} className="text-white hover:bg-white/10">
          <ArrowLeft className="h-8 w-8" />
        </Button>
        <h1 className="text-xl font-bold">{movie.title}</h1>
      </div>

      <video 
        ref={videoRef}
        src={movie.videoUrl} 
        className="h-full w-full object-contain"
        autoPlay
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
        onClick={togglePlay}
      />

      {/* Custom Controls */}
      <div className={`absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/90 to-transparent p-8 transition-opacity duration-500 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        {/* Progress Bar */}
        <div className="relative w-full h-1 bg-gray-600 mb-6 group/progress cursor-pointer">
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={progress} 
            onChange={handleSeek}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="absolute top-0 left-0 h-full bg-netflix-red" style={{ width: `${progress}%` }} />
          <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-netflix-red rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity" style={{ left: `${progress}%` }} />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={togglePlay} className="text-white hover:scale-110 transition-transform">
              {isPlaying ? <Pause className="h-8 w-8 fill-current" /> : <Play className="h-8 w-8 fill-current" />}
            </button>
            <button onClick={() => videoRef.current && (videoRef.current.currentTime -= 10)} className="text-white hover:scale-110 transition-transform">
              <RotateCcw className="h-6 w-6" />
            </button>
            <div className="flex items-center gap-4 group/volume">
              <button onClick={toggleMute} className="text-white">
                {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
              </button>
              <input type="range" className="w-0 group-hover/volume:w-24 transition-all accent-netflix-red" />
            </div>
            <span className="text-sm font-medium text-gray-300">
              {Math.floor((videoRef.current?.currentTime || 0) / 60)}:
              {String(Math.floor((videoRef.current?.currentTime || 0) % 60)).padStart(2, '0')} / 
              {Math.floor(duration / 60)}:
              {String(Math.floor(duration % 60)).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <button className="text-white hover:rotate-90 transition-transform">
              <Settings className="h-6 w-6" />
            </button>
            <button onClick={toggleFullscreen} className="text-white hover:scale-110 transition-transform">
              <Maximize className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Watch;
