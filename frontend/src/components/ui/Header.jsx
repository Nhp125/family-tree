import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigationItems = [
    { name: 'Trang chủ', href: '/', active: currentPath === '/' },
    { name: 'Cây gia phả', href: '/explore', active: currentPath === '/explore' },
    { name: 'Thành tích', href: '/achievements', active: currentPath === '/achievements' },
    { name: 'Tâm sự', href: '/community', active: currentPath === '/community' },
  ];

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-background/80 backdrop-blur-cosmic border-b mystical-border' :'bg-transparent'
      }`}
    >
      <div className="w-full">
        <div className="flex items-center justify-between h-16 px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center">
            <a href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-accent flex items-center justify-center cosmic-glow-hover transition-all duration-300">
                  <svg 
                    width="24" 
                    height="24" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    className="text-primary"
                  >
                    <circle cx="12" cy="12" r="3" fill="currentColor" />
                    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1" opacity="0.6" />
                    <circle cx="12" cy="12" r="12" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
                    <path d="M12 2v4M12 18v4M22 12h-4M6 12H2" stroke="currentColor" strokeWidth="1" opacity="0.8" />
                  </svg>
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full animate-cosmic-glow"></div>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-foreground font-playfair">
                  RiO Universe
                </h1>
                <p className="text-xs text-muted-foreground -mt-1">
                  Cosmic Journey
                </p>
              </div>
            </a>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navigationItems?.map((item) => (
              <a
                key={item?.name}
                href={item?.href}
                className={`relative px-3 py-2 text-sm font-medium transition-all duration-300 group ${
                  item?.active
                    ? 'text-accent' :'text-muted-foreground hover:text-foreground'
                }`}
              >
                {item?.name}
                {item?.active && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-secondary to-accent cosmic-glow"></div>
                )}
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-secondary to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </a>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
            >
              Sự kiện
            </Button>
            <Link to="/login">
              <Button
                variant="default"
                size="sm"
                className="cosmic-button text-primary-foreground font-medium rounded-full px-4 py-2"
              >
                Đăng nhập
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMobileMenu}
              className="text-foreground"
            >
              <Icon 
                name={isMobileMenuOpen ? "X" : "Menu"} 
                size={24} 
              />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-background/95 backdrop-blur-cosmic border-t mystical-border">
            <div className="px-6 py-4 space-y-4">
              {navigationItems?.map((item) => (
                <a
                  key={item?.name}
                  href={item?.href}
                  className={`block px-3 py-2 text-base font-medium transition-colors duration-300 ${
                    item?.active
                      ? 'text-accent bg-accent/10 rounded-lg' :'text-muted-foreground hover:text-foreground'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item?.name}
                </a>
              ))}
              <div className="pt-4 border-t mystical-border space-y-3">
                <Button
                  variant="ghost"
                  fullWidth
                  className="justify-start text-muted-foreground hover:text-foreground"
                >
                  Sự kiện
                </Button>
                <Link to="/login">
                  <Button
                    variant="default"
                    fullWidth
                    className="cosmic-button text-primary-foreground font-medium"
                  >
                    Đăng nhập
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;