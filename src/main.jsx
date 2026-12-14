import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Search, Code2, Camera, FileText, Mail, Layers } from 'lucide-react';
import { Button } from './components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from './components/ui/dialog';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from './components/ui/command';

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
    const sections = links.map(link => ({ link, section: document.querySelector(link.hash) })).filter(item => item.section);
    const progress = document.querySelector('.reading-progress span');
    let frame;
    const update = () => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      progress.style.width = `${distance > 0 ? Math.min(100, scrollY / distance * 100) : 0}%`;
      const atBottom = distance > 0 && scrollY >= distance - 4;
      const current = atBottom
        ? sections.find(item => item.link.hash === '#contact')
        : sections.filter(item => item.section.getBoundingClientRect().top <= 150).sort((a, b) => a.section.getBoundingClientRect().top - b.section.getBoundingClientRect().top).at(-1);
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

function RobotPet() {
  const [waving, setWaving] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const greet = () => {
    clearTimeout(timer.current);
    setWaving(true);
    timer.current = setTimeout(() => setWaving(false), 1800);
  };
  return <div className={`robot-companion ${waving ? 'is-waving' : ''}`}>
    <p className="robot-message" role="status" aria-live="polite">{waving ? 'Thanks for stopping by.' : 'A little wave before you go?'}</p>
    <button type="button" className="robot-pet" aria-label="Say hi to the robot pet" onClick={greet}>
      <svg viewBox="0 0 144 142" width="144" height="142" fill="none" aria-hidden="true">
        <ellipse className="robot-shadow" cx="72" cy="130" rx="39" ry="5"/>
        <g className="robot-character">
          <path d="M72 25V14" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="72" cy="10" r="5" className="robot-antenna"/>
          <rect x="29" y="28" width="86" height="57" rx="19" className="robot-shell" stroke="currentColor" strokeWidth="2"/>
          <rect x="39" y="39" width="66" height="34" rx="11" className="robot-screen"/>
          <g className="robot-eyes" strokeWidth="4" strokeLinecap="round"><path d={waving ? 'M51 55L56 50L61 55' : 'M55 51V58'}/><path d={waving ? 'M82 55L87 50L92 55' : 'M87 51V58'}/></g>
          <path d="M67 62Q72 66 77 62" className="robot-smile" strokeWidth="2" strokeLinecap="round"/>
          <path d="M48 87H96V106Q96 116 86 116H58Q48 116 48 106Z" className="robot-shell" stroke="currentColor" strokeWidth="2"/>
          <path d="M62 97L67 101L62 105M74 105H82" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M48 93L34 101" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/>
          <g className="robot-wave"><path d="M96 93L112 99L119 83" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/><circle cx="120" cy="79" r="5" className="robot-antenna"/></g>
          <path d="M59 117V125H49M85 117V125H95" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
        </g>
      </svg>
    </button>
  </div>;
}

createRoot(document.getElementById('quick-navigation')).render(<QuickNavigation/>);
createRoot(document.getElementById('robot-pet-root')).render(<RobotPet/>);
