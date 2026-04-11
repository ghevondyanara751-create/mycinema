import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { collection, query, where, getDocs, documentId } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { LogOut, User as UserIcon, Mail, Shield, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user, profile, logout, isAdmin } = useAuth();
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchWatchlist = async () => {
      if (!profile?.watchlist?.length) return;
      setLoading(true);
      try {
        const q = query(collection(db, 'content'), where(documentId(), 'in', profile.watchlist));
        const snapshot = await getDocs(q);
        setWatchlist(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching watchlist:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWatchlist();
  }, [profile]);

  if (!user) return null;

  return (
    <div className="container mx-auto pt-24 px-4 max-w-6xl">
      <h1 className="text-3xl font-bold mb-8">Account Settings</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <Card className="bg-netflix-black border-white/10 text-white col-span-1">
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <Avatar className="h-24 w-24 mb-4">
              <AvatarImage src={user.photoURL || ''} />
              <AvatarFallback className="text-2xl bg-netflix-red">
                {user.displayName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-bold">{user.displayName}</h2>
            <p className="text-gray-400 text-sm mb-4">{profile?.role || 'User'}</p>
            <Button variant="destructive" onClick={logout} className="w-full">
              <LogOut className="mr-2 h-4 w-4" /> Sign Out
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-netflix-black border-white/10 text-white lg:col-span-2">
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-4 p-4 bg-white/5 rounded-lg">
                <UserIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Full Name</p>
                  <p className="font-medium">{user.displayName}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-white/5 rounded-lg">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Email Address</p>
                  <p className="font-medium">{user.email}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-lg">
              <Shield className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500 uppercase font-bold">Account Status</p>
                <p className="font-medium">{isAdmin ? 'Administrator' : 'Standard Member'}</p>
              </div>
            </div>

            <div className="pt-4">
              <h3 className="text-lg font-bold mb-4">Subscription</h3>
              <div className="p-4 border border-netflix-red rounded-lg bg-netflix-red/10">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold">Premium Plan</p>
                    <p className="text-sm text-gray-300">Ultra HD + HDR available</p>
                  </div>
                  <span className="bg-netflix-red px-2 py-1 rounded text-xs font-bold uppercase">Active</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Bookmark className="h-6 w-6 text-netflix-red" />
          <h2 className="text-2xl font-bold">My Watchlist</h2>
        </div>
        
        {watchlist.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {watchlist.map(item => (
              <Link key={item.id} to={`/movie/${item.id}`} className="group relative aspect-video rounded-md overflow-hidden bg-white/5">
                <img 
                  src={item.thumbnailUrl} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-transform group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-sm font-bold text-center px-2">{item.title}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white/5 rounded-xl border border-white/10">
            <p className="text-gray-400">Your watchlist is empty. Start adding some movies!</p>
            <Link to="/">
              <Button variant="link" className="text-netflix-red mt-2">Browse Movies</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
