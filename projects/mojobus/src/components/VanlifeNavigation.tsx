import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Menu,
  X,
  Home,
  Users,
  MapPin,
  Sun,
  Waves,
  Heart,
  LogIn,
  FileText,
  PenTool
} from 'lucide-react';
import { LoginArea } from '@/components/auth/LoginArea';
import { useCurrentUser } from '@/hooks/useCurrentUser';

export function VanlifeNavigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user } = useCurrentUser();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/artikel', label: 'Artikel', icon: PenTool },
    { path: '/notes', label: 'Notes', icon: FileText },
    { path: '/about', label: 'About', icon: Users },
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'nav-glass shadow-lg py-3'
          : 'bg-transparent py-6'
      }`}>
        <div className="content-max-width">
          <div className="flex items-center justify-between">
            {/* Logo - Simple Waves Icon */}
            <Link
              to="/"
              className="flex items-center gap-3 text-2xl font-serif text-ocean-blue dark:text-wave-foam hover:text-sunset-orange transition-colors"
            >
              <Waves className="w-8 h-8" />
              <span className="hidden sm:inline">Mojobus</span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
              {navItems.map(({ path, label, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 ${
                    location.pathname === path
                      ? 'bg-sunset-orange text-white'
                        : 'text-muted-foreground hover:text-ocean-blue hover:bg-sand-beige/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-4">
              {/* Theme Toggle & User */}
              <div className="hidden md:flex items-center gap-3">
                {user ? (
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.metadata?.picture} alt={user.metadata?.name} />
                    <AvatarFallback className="bg-sand-beige text-ocean-blue">
                      {user.metadata?.name?.charAt(0) || '?'}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <LoginArea className="flex">
                    <Button variant="ghost" size="sm" className="rounded-full gap-2">
                      <LogIn className="w-4 h-4" />
                      <span className="hidden lg:inline">Anmelden</span>
                    </Button>
                  </LoginArea>
                )}
              </div>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden rounded-full"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Mobile Menu Panel */}
          <div className="absolute top-0 right-0 bottom-0 w-80 bg-background border-l border-border shadow-xl">
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xl font-serif text-ocean-blue">
                  <Waves className="w-8 h-8" />
                  <span>Mojobus</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>Unterwegs</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Sun className="w-4 h-4" />
                    <span>Solar</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Navigation */}
              <div className="space-y-2">
                {navItems.map(({ path, label, icon: Icon }) => (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      location.pathname === path
                        ? 'bg-sunset-orange text-white'
                          : 'text-muted-foreground hover:text-ocean-blue hover:bg-sand-beige/50'
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{label}</span>
                  </Link>
                ))}
              </div>

              {/* Footer Info */}
              <div className="pt-6 border-t border-border space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4" />
                    <span>Made with Love</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>Vanlife Explorer</span>
                  </div>
                </div>
              </div>
              <div className="text-center text-xs text-muted-foreground">
                Version 1.0.0
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Spacer for fixed nav */}
      <div className="h-20" />
    </>
  );
};

export default VanlifeNavigation;