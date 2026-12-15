import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { createSpring } from './motion-spring';

const WALK_SPEED = 30;
const GREETING_DURATION = 2200;
const mobileDock = matchMedia('(max-width: 720px)');

export function RoamingPet() {
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [message, setMessage] = useState('');
  const pet = useRef(null);
  const canvas = useRef(null);
  const restore = useRef(null);
  const motion = useRef({ x: 24, direction: 1, hover: false, reactionUntil: 0, hopTime: 0 });
  const greetingTimer = useRef();
  const greetingCount = useRef(0);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPaused(preference.matches);
    preference.addEventListener('change', update);
    return () => { preference.removeEventListener('change', update); clearTimeout(greetingTimer.current); };
  }, []);

  useEffect(() => {
    if (!visible) { restore.current?.focus(); return; }
    const context = canvas.current.getContext('2d');
    const lane = pet.current.parentElement;
    const state = motion.current;
    const stride = createSpring({ stiffness: 280, damping: 22 });
    const hop = createSpring({ stiffness: 520, damping: 16 });
    let frame;
    let previous;
    let elapsed = 0;
    const dark = () => document.documentElement.dataset.theme === 'dark';
    const render = now => {
      const delta = previous === undefined ? 0 : Math.min((now - previous) / 1000, .05);
      previous = now;
      const max = Math.max(12, lane.clientWidth - 166);
      const walking = !mobileDock.matches && !paused && !state.hover && now > state.reactionUntil;
      if (walking) {
        const speed = stride.step(state.direction * WALK_SPEED, delta);
        elapsed += delta * Math.abs(speed) / WALK_SPEED;
        state.x += speed * delta;
        if (state.x > max) state.direction = -1;
        if (state.x < 12) state.direction = 1;
      } else {
        stride.reset();
      }
      state.x = Math.max(12, Math.min(max, state.x));
      pet.current.style.transform = `translateX(${state.x}px)`;
      context.clearRect(0, 0, 24, 28);
      const fill = (color, x, y, width, height) => { context.fillStyle = color; context.fillRect(x, y, width, height); };
      const shell = dark() ? '#9ac4a7' : '#50866b';
      const edge = dark() ? '#d2e8d5' : '#294b38';
      const happy = now < state.reactionUntil;
      // The sprite hops inside its hit area so the button remains easy to click.
      const hopTarget = state.hopTime > 0 ? -8 : 0;
      state.hopTime = paused ? 0 : Math.max(0, state.hopTime - delta);
      const lift = paused ? 0 : Math.min(0, hop.step(hopTarget, delta));
      canvas.current.style.transform = `translateY(${lift}px)`;
      const step = walking ? Math.floor(elapsed * 7) % 2 : 0;
      const bob = walking && step ? 1 : 0;
      context.save();
      context.translate(0, -bob);
      fill(edge, 11, 3, 2, 4); fill(shell, 10, 1, 4, 3);
      fill(edge, 5, 6, 14, 11); fill(shell, 6, 5, 12, 11);
      fill(shell, 3, 9, 2, 5); fill(shell, 19, 9, 2, 5);
      fill('#173b2a', 7, 8, 10, 6);
      if (happy) {
        fill('#e0f8d9', 8, 10, 1, 1); fill('#e0f8d9', 9, 9, 1, 1); fill('#e0f8d9', 10, 10, 1, 1);
        fill('#e0f8d9', 13, 10, 1, 1); fill('#e0f8d9', 14, 9, 1, 1); fill('#e0f8d9', 15, 10, 1, 1);
      } else {
        const blink = !paused && Math.floor(now / 160) % 29 === 0;
        const look = state.direction > 0 ? 1 : 0;
        fill('#e0f8d9', 8 + look, 10, 2, blink ? 1 : 2); fill('#e0f8d9', 13 + look, 10, 2, blink ? 1 : 2);
      }
      fill('#e0f8d9', 10, 13, 4, 1);
      fill(edge, 7, 17, 10, 7); fill(shell, 8, 17, 8, 6);
      fill('#d2e8d5', 10, 19, 2, 2); fill('#294b38', 13, 20, 1, 1);
      fill(shell, 4, 18, 2, 5); fill(shell, 18, happy ? 14 : 18, 2, happy ? 7 : 5);
      if (happy) fill(shell, 20, 13, 2, 2);
      fill(edge, 8, 24, 3, 2 + step); fill(edge, 13, 24, 3, 3 - step);
      fill(edge, state.direction > 0 ? 8 : 7, 26, 4, 1); fill(edge, state.direction > 0 ? 13 : 12, 26, 4, 1);
      context.restore();
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [visible, paused]);

  const greet = text => {
    motion.current.reactionUntil = performance.now() + GREETING_DURATION;
    motion.current.hopTime = .09;
    setMessage(text || ['Hi!', 'Enjoy exploring.', 'Thanks for stopping by.'][greetingCount.current++ % 3]);
    clearTimeout(greetingTimer.current);
    greetingTimer.current = setTimeout(() => setMessage(''), 2600);
  };
  if (!visible) return <button ref={restore} className="pet-return" onClick={() => setVisible(true)}>Show companion</button>;
  return <aside className="pet-lane" aria-label="Animated portfolio companion">
    <div ref={pet} className="roaming-pet" onPointerEnter={event => { if (event.pointerType === 'mouse') motion.current.hover = true; }} onPointerLeave={() => { motion.current.hover = false; }} onFocusCapture={event => { if (event.target.matches(':focus-visible')) motion.current.hover = true; }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) motion.current.hover = false; }}>
      <div className="pet-message" role="status" aria-live="polite">{message}</div>
      <button className="pet-character" aria-label="Say hi to the roaming robot" onClick={() => greet()} onDoubleClick={() => greet('Beep boop!')} onKeyDown={event => {
        if (!mobileDock.matches && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
          event.preventDefault();
          motion.current.direction = event.key === 'ArrowRight' ? 1 : -1;
          motion.current.x += motion.current.direction * 24;
        }
      }}><canvas ref={canvas} width="24" height="28" aria-hidden="true"/></button>
      <div className="pet-controls">
        <button className="pet-motion-toggle" aria-label={paused ? 'Resume companion movement' : 'Pause companion movement'} onClick={() => setPaused(value => !value)}>{paused ? <Play aria-hidden="true"/> : <Pause aria-hidden="true"/>}</button>
        <button aria-label="Hide companion" onClick={() => setVisible(false)}><X aria-hidden="true"/></button>
      </div>
    </div>
  </aside>;
}
