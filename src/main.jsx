import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Search, ArrowRight, RotateCcw, Check, Code2, Camera, FileText, Mail, Layers, FlaskConical } from 'lucide-react';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Card, CardContent, CardHeader } from './components/ui/card';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from './components/ui/dialog';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from './components/ui/command';
import { scoreNotes } from '../signal-ranking.js';
import '../workflow-lab.js';

const sample = ['Admins requested a CSV export.', 'Import retries block onboarding.', 'Import retries block onboarding!'];

function SignalDemo() {
  const [ranked, setRanked] = useState(false);
  const result = scoreNotes(sample);
  const rows = ranked ? result.ranked.map(signal => signal.note) : sample;
  return <Card className="hero-demo" aria-labelledby="hero-demo-title">
    <CardHeader className="demo-header">
      <div className="demo-meta"><Badge variant="secondary">Interactive sample</Badge><span className="demo-runtime">Runs locally</span></div>
      <h2 id="hero-demo-title">From notes to a next step.</h2>
      <p className="demo-description">Three notes. One duplicate. What comes first?</p>
    </CardHeader>
    <CardContent className="demo-content">
      <ol className="hero-signals" aria-label={ranked ? 'Ranked sample signals' : 'Sample notes'}>
        {rows.map((note, index) => <li key={note}><span className="signal-position" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span>{note}</span>{ranked && index === 0 && <Badge variant="outline" className="priority-badge">Priority</Badge>}</li>)}
      </ol>
      <div className="hero-demo-actions"><Button onClick={() => setRanked(!ranked)} aria-controls="hero-demo-result">{ranked ? <RotateCcw aria-hidden="true"/> : <FlaskConical aria-hidden="true"/>}{ranked ? 'Reset demo' : 'Rank these signals'}</Button><a href="#workflow-lab" onClick={() => { document.querySelector('.workflow-disclosure').open = true; }}>Explore the workflow <ArrowRight aria-hidden="true" size={14}/></a></div>
      <div id="hero-demo-result" className="hero-demo-result" role="status" aria-live="polite" aria-atomic="true">{ranked ? <><p><Check size={14} aria-hidden="true"/>{result.repeats} duplicate removed · {result.ranked.length} signals ranked</p><p>Investigate the blocked import first. Re-run it twice and check that onboarding completes without duplicate records.</p></> : <p className="demo-footnote">A rule-based example of the pipeline I worked on.</p>}</div>
    </CardContent>
  </Card>;
}

const destinations = [
  { label: 'Try the signal workflow', href: '#workflow-lab', Icon: FlaskConical, keywords: 'demo notes ranking brief' },
  { label: 'Selected work', href: '#work', Icon: Code2, keywords: 'actionairy setmaker projects' },
  { label: 'Skills', href: '#stack', Icon: Layers, keywords: 'python typescript react stack' },
  { label: 'Street photography', href: '#photography', Icon: Camera, keywords: 'photos session road baguio' },
  { label: 'Engineering CV', href: 'cv.html', Icon: FileText, keywords: 'resume experience' },
  { label: 'Get in touch', href: '#contact', Icon: Mail, keywords: 'email linkedin contact' },
];

function QuickNavigation() {
  const [open, setOpen] = useState(false);
  const pendingDestination = useRef(null);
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
      if (href === '#workflow-lab') document.querySelector('.workflow-disclosure').open = true;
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
      <Command label="Portfolio navigation"><CommandInput placeholder="Where would you like to go?"/><CommandList><CommandEmpty>No matches. Try “work”, “demo”, or “photos”.</CommandEmpty><CommandGroup heading="Explore the portfolio">{destinations.map(({ label, href, Icon, keywords }) => <CommandItem key={href} value={label} keywords={[keywords]} onSelect={() => navigate(href)}><Icon aria-hidden="true"/><span>{label}</span></CommandItem>)}</CommandGroup></CommandList></Command>
      <div className="command-hint"><span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span><span><kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</span></div>
    </DialogContent>
  </Dialog>;
}

createRoot(document.getElementById('hero-demo-root')).render(<SignalDemo/>);
createRoot(document.getElementById('quick-navigation')).render(<QuickNavigation/>);
