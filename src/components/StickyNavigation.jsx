import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut, Loader2, LayoutDashboard, Home, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const navLinks = [{
  name: 'Home',
  href: '#home'
}, {
  name: 'Services',
  href: '#services'
}, {
  name: 'Brands',
  href: '#brands'
}, {
  name: 'Portfolio',
  href: '#portfolio'
}, {
  name: 'Contact',
  href: '#cta'
}];

const StickyNavigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, userRole, signOut, getRedirectPath } = useAuth();
  const { toast } = useToast();

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClick = (e, href) => {
    e.preventDefault();
    setIsOpen(false);
    
    if (!isHomePage) {
      navigate('/');
      setTimeout(() => {
        const id = href.substring(1);
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return;
    }

    const id = href.substring(1);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth'
      });
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      const result = await signOut();
      if (result && !result.success) {
        toast({
          title: "Notice",
          description: "Local session cleared.",
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred during logout.",
      });
    } finally {
      setIsLoggingOut(false);
      navigate('/');
    }
  };

  const handleDashboardClick = () => {
    setIsOpen(false);
    if (userRole) {
      navigate(getRedirectPath(userRole));
    }
  };

  const handleHomeClick = () => {
    setIsOpen(false);
    navigate('/');
  };

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b border-transparent", 
      isScrolled || isOpen ? "bg-black/90 backdrop-blur-md py-3 md:py-4 border-white/10 shadow-lg shadow-black/50" : "bg-transparent py-4 md:py-6"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        <a href="#home" className="text-xl md:text-2xl font-bold text-white tracking-tighter hover:text-[#C41E3A] transition-colors relative z-50 flex items-center touch-friendly" onClick={e => handleClick(e, '#home')}>
          OFF THE GROUND
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex flex-grow items-center justify-center gap-8">
          {navLinks.map(link => (
            <a key={link.name} href={link.href} onClick={e => handleClick(e, link.href)} className="text-sm font-bold uppercase tracking-widest text-white/70 hover:text-white transition-all duration-300 relative group touch-friendly flex items-center">
              {link.name}
            </a>
          ))}
        </div>
        
        <div className="hidden md:flex items-center gap-4">
          {currentUser ? (
            <div className="flex items-center gap-2 lg:gap-4">
              {!isHomePage && (
                <button 
                  onClick={handleHomeClick}
                  className="text-white/50 hover:text-white transition-colors p-2 rounded-full hover:bg-white/5 flex items-center gap-2 text-sm font-bold uppercase tracking-widest touch-friendly"
                  title="Home"
                >
                  <Home size={18} /> <span className="hidden lg:inline">Home</span>
                </button>
              )}
              <button 
                onClick={handleDashboardClick}
                className="text-white/50 hover:text-white transition-colors p-2 rounded-full hover:bg-white/5 flex items-center gap-2 text-sm font-bold uppercase tracking-widest touch-friendly"
                title="Dashboard"
              >
                <LayoutDashboard size={18} /> <span className="hidden lg:inline">Dashboard</span>
              </button>
              <button 
                onClick={handleLogout} 
                disabled={isLoggingOut}
                className="text-white/50 hover:text-[#C41E3A] transition-colors p-2 rounded-full hover:bg-white/5 flex items-center gap-2 text-sm font-bold uppercase tracking-widest disabled:opacity-50 touch-friendly" 
                title="Logout"
              >
                {isLoggingOut ? <Loader2 size={18} className="animate-spin" /> : <LogOut size={18} />} <span className="hidden lg:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button onClick={() => navigate('/login')} className="text-white/50 hover:text-white transition-colors p-2 rounded-full hover:bg-white/5 flex items-center gap-2 text-sm font-bold uppercase tracking-widest touch-friendly" title="Login">
              <User size={18} /> <span className="hidden lg:inline">Login</span>
            </button>
          )}
          <a href="#cta" onClick={e => handleClick(e, '#cta')} className="px-6 py-3 bg-white text-black font-bold text-sm uppercase rounded-full hover:bg-[#C41E3A] hover:text-white transition-all duration-300 touch-friendly flex items-center">
            Let's Talk
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center gap-2 relative z-50">
          {currentUser ? (
            <button onClick={handleLogout} disabled={isLoggingOut} className="text-white/80 hover:text-[#C41E3A] transition-colors disabled:opacity-50 touch-friendly flex items-center justify-center">
              {isLoggingOut ? <Loader2 size={24} className="animate-spin" /> : <LogOut size={24} />}
            </button>
          ) : (
            <button onClick={() => navigate('/login')} className="text-white/80 hover:text-white transition-colors touch-friendly flex items-center justify-center">
              <User size={24} />
            </button>
          )}
          <button className="text-white p-2 hover:bg-white/10 rounded-full transition-colors touch-friendly flex items-center justify-center" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle Menu">
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer - Slides from left */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '-100%' }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: '-100%' }} 
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed top-0 left-0 bottom-0 w-4/5 max-w-sm bg-black border-r border-white/10 flex flex-col pt-24 pb-8 px-6 md:hidden shadow-2xl z-40 overflow-y-auto"
          >
            <div className="flex flex-col gap-6 w-full">
              {navLinks.map(link => (
                <a key={link.name} href={link.href} onClick={e => handleClick(e, link.href)} className="text-xl font-bold uppercase tracking-widest text-white/80 hover:text-white transition-colors touch-friendly flex items-center w-full border-b border-white/5 pb-4">
                  {link.name}
                </a>
              ))}
              {currentUser && (
                <div className="mt-4 flex flex-col gap-4">
                  {!isHomePage && (
                    <button onClick={handleHomeClick} className="text-lg font-bold uppercase tracking-widest text-white/80 hover:text-white transition-colors flex items-center gap-3 touch-friendly w-full text-left">
                      <Home size={24} /> Home
                    </button>
                  )}
                  <button onClick={handleDashboardClick} className="text-lg font-bold uppercase tracking-widest text-white/80 hover:text-white transition-colors flex items-center gap-3 touch-friendly w-full text-left">
                    <LayoutDashboard size={24} /> Dashboard
                  </button>
                </div>
              )}
              <a href="#cta" onClick={e => handleClick(e, '#cta')} className="mt-8 px-8 py-4 bg-white text-black text-center font-bold uppercase tracking-widest rounded-full touch-friendly flex items-center justify-center w-full">
                Let's Talk
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Mobile Overlay Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>
    </nav>
  );
};

export default StickyNavigation;