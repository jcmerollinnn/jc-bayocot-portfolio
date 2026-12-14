import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Search, Code2, Camera, FileText, Mail, Layers } from 'lucide-react';
import { Button } from './components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from './components/ui/dialog';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from './components/ui/command';
import { RoamingPet } from './roaming-pet';
import './signal-lettering';

const destinations = [
  { label: 'Selected work', href: '#work', Icon: Code2, keywords: 'actionairy setmaker projects' },
  { label: 'Signal/Crawl contribution', href: '#signal-crawl', Icon: Code2, keywords: 'pipeline python research' },
  { label: 'Skills', href: '#stack', Icon: Layers, keywords: 'python typescript react stack' },
  { label: 'Street photography', href: '#photography', Icon: Camera, keywords: 'photos session road baguio' },
  { label: 'Engineering CV', href: 'cv.html', Icon: FileText, keywords: 'resume experience' },
  { label: 'Get in touch', href: '#contact', Icon: Mail, keywords: 'email linkedin contact' },
];

function QuickNavigation() {
  const [open, setOpen] = useState(false);
  const pendingDestination = useRef(null);
  useEffect(() => {
    const links = [...document.querySelectorAll('.site-header nav a[href^="#"]')];
    const sections = links.map(link => ({
      link,
      section: document.querySelector(link.hash === '#work' ? '#signal-title' : link.hash),
    })).filter(item => item.section);
    const progress = document.querySelector('.reading-progress span');
    let frame;
    const update = () => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      progress.style.width = `${distance > 0 ? Math.min(100, scrollY / distance * 100) : 0}%`;
      const atBottom = distance > 0 && scrollY >= distance - 4;
      const current = atBottom
        ? sections.find(item => item.link.hash === '#contact')
        : sections.map(item => ({ ...item, top: item.section.getBoundingClientRect().top }))
          .filter(item => item.top <= (item.link.hash === '#work' ? Math.max(150, innerHeight * .36) : 150))
          .sort((a, b) => a.top - b.top).at(-1);
      links.forEach(link => {
        if (link === current?.link) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    update();
    return () => { removeEventListener('scroll', schedule); removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => {
    const handleKey = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(value => !value);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);
  const navigate = href => {
    pendingDestination.current = href;
    setOpen(false);
  };
  const finishNavigation = event => {
    const href = pendingDestination.current;
    if (!href) return;
    pendingDestination.current = null;
    event.preventDefault();
    if (href.startsWith('#')) {
      history.pushState(null, '', href);
      const destination = document.querySelector(href);
      if (!destination) return;
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
      destination.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    } else window.location.assign(href);
  };
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant="outline" size="sm" className="quick-nav-trigger" aria-label="Explore portfolio"><Search aria-hidden="true"/><span>Explore</span><kbd>Ctrl K</kbd></Button></DialogTrigger>
    <DialogContent className="navigation-dialog" aria-describedby="navigation-description" onCloseAutoFocus={finishNavigation}>
      <DialogTitle className="sr-only">Explore JC’s portfolio</DialogTitle>
      <DialogDescription id="navigation-description" className="sr-only">Search pages and sections. Use the arrow keys to choose, Enter to open, or Escape to close.</DialogDescription>
      <Command label="Portfolio navigation"><CommandInput placeholder="Where would you like to go?"/><CommandList><CommandEmpty>No matches. Try “work”, “skills”, or “photos”.</CommandEmpty><CommandGroup heading="Explore the portfolio">{destinations.map(({ label, href, Icon, keywords }) => <CommandItem key={href} value={label} keywords={[keywords]} onSelect={() => navigate(href)}><Icon aria-hidden="true"/><span>{label}</span></CommandItem>)}</CommandGroup></CommandList></Command>
      <div className="command-hint"><span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span><span><kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</span></div>
    </DialogContent>
  </Dialog>;
}

createRoot(document.getElementById('quick-navigation')).render(<QuickNavigation/>);
createRoot(document.getElementById('roaming-pet-root')).render(<RoamingPet/>);
