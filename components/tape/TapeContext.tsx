import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { SectionId } from '../../types';

export type Track = 'research' | 'projects';
export const trackNumbers = { research: '01', projects: '02' };

type Cue =
  | { type: 'track'; track: Track }
  | { type: 'scan' }
  | { type: 'rewind'; date: string; held?: boolean };

interface TapeState {
  back: boolean;
  stamps: Record<Track, boolean>;
  position: number;
  cue: Cue | null;
  flip: () => void;
  collect: (track: Track) => void;
  preview: (cue: Cue | null, duration?: number) => void;
  scan: (token: number, held?: boolean) => void;
}

const emptyStamps = { research: false, projects: false };
const initialPosition = 166;

// Standalone sections render without the interactive player during static previews.
const TapeContext = createContext<TapeState>({
  back: false, stamps: emptyStamps, position: initialPosition, cue: null,
  flip() {}, collect() {}, preview() {}, scan() {},
});

export function useTape() {
  return useContext(TapeContext);
}

export function TapeProvider({ section, children }: { section: SectionId; children: ReactNode }) {
  const [back, setBack] = useState(false);
  const [stamps, setStamps] = useState(emptyStamps);
  const [position, setPosition] = useState(initialPosition);
  const [cue, setCue] = useState<Cue | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const previous = useRef(section);

  function preview(next: Cue | null, duration?: number) {
    window.clearTimeout(timer.current);
    setCue(next);
    if (duration) timer.current = window.setTimeout(() => setCue(null), duration);
  }

  useEffect(() => {
    const from = previous.current;
    previous.current = section;
    if (section === 'overview' && (from === 'research' || from === 'projects')) {
      preview({ type: 'track', track: from }, 3300);
    } else {
      preview(null);
    }
    return () => window.clearTimeout(timer.current);
  }, [section]);

  function flip() {
    preview(null);
    setBack(value => !value);
  }

  function collect(track: Track) {
    setStamps(current => current[track] ? current : { ...current, [track]: true });
  }

  function scan(token: number, held = false) {
    setPosition(token);
    preview({ type: 'scan' }, held ? undefined : 2150);
  }

  return (
    <TapeContext.Provider value={{ back, stamps, position, cue, flip, collect, preview, scan }}>
      {children}
    </TapeContext.Provider>
  );
}
