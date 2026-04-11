import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, User, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

const Navbar = () => {
  const { user, profile, isAdmin, signIn, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 z-50 w-full transition-colors duration-300 ${isScrolled ? 'bg-netflix-black' : 'bg-gradient-to-b from-black/80 to-transparent'}`}>
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-bold tracking-tighter text-netflix-red">
            CINESTREAM
          </Link>
          <div className="hidden items-center gap-4 text-sm font-medium md:flex">
            <Link to="/" className="hover:text-gray-300">Home</Link>
            <Link to="/?type=series" className="hover:text-gray-300">TV Shows</Link>
            <Link to="/?type=movie" className="hover:text-gray-300">Movies</Link>
            <Link to="/profile" className="hover:text-gray-300">My List</Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Titles, people, genres" 
              className="h-9 w-64 rounded-sm bg-black/40 pl-8 pr-4 text-sm outline-none ring-1 ring-white/20 focus:ring-white/40"
            />
          </div>
          
          <Bell className="h-5 w-5 cursor-pointer text-gray-300 hover:text-white" />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="cursor-pointer outline-none">
                <Avatar className="h-8 w-8 rounded-sm">
                  <AvatarImage src={user.photoURL || ''} />
                  <AvatarFallback className="rounded-sm bg-netflix-red text-white">
                    {user.displayName?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 border-netflix-black bg-netflix-black text-white">
                <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer focus:bg-white/10 focus:text-white">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem onClick={() => navigate('/admin')} className="cursor-pointer focus:bg-white/10 focus:text-white">
                    <Shield className="mr-2 h-4 w-4" />
                    Admin Panel
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={logout} className="cursor-pointer focus:bg-white/10 focus:text-white">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={signIn} className="bg-netflix-red hover:bg-red-700">
              Sign In
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
