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
    { name: 'Thành viên', href: '/members', active: currentPath === '/members' },
    { name: 'Thành tích', href: '/achievements', active: currentPath === '/achievements' },
    { name: 'Sự kiện', href: '/events', active: currentPath === '/events' },
    { name: 'Tâm sự', href: '/confessions', active: currentPath === '/confessions' },
  ];

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
        ? 'bg-background/80 backdrop-blur-cosmic border-b mystical-border'
        : 'bg-transparent'
        }`}
    >
      <div className="w-full">
        <div className="flex items-center justify-between h-16 px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center">
            <a href="/" className="flex items-center space-x-3 group">
              <img
                src="https://ik.imagekit.io/thu2005/logo%201.png"
                alt="RiO Universe Logo"
                className="w-[100px] h-[100px] ml-2 object-contain transition-all duration-300 group-hover:scale-110"
              />
            </a>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navigationItems?.map((item) => (
              <a
                key={item?.name}
                href={item?.href}
                className={`relative px-3 py-2 text-sm font-medium transition-all duration-300 group ${item?.active ? 'text-accent' : 'text-muted-foreground hover:text-foreground'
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
          <div className="hidden lg:flex items-center">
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
              <Icon name={isMobileMenuOpen ? 'X' : 'Menu'} size={24} />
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
                  className={`block px-3 py-2 text-base font-medium transition-colors duration-300 ${item?.active
                    ? 'text-accent bg-accent/10 rounded-lg'
                    : 'text-muted-foreground hover:text-foreground'
                    }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item?.name}
                </a>
              ))}
              <div className="pt-4 border-t mystical-border">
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
