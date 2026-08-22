'use client';

import Link from 'next/link';
import { ArrowLeft, Map as MapIcon, Volume2 } from 'lucide-react';
import AccessibleMapGuide from '@/components/AccessibleMapGuide';

export default function AccessibleMapPage() {
  return (
    <div className="page fade-in">
      <header>
        <Link href="/map" className="inline-flex items-center gap-2 text-sm font-black text-[#176b4d]" aria-label="Back to visual map">
          <ArrowLeft size={17} aria-hidden="true" /> Visual map
        </Link>
        <div className="mt-5 flex items-start gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#163d30] text-white">
            <Volume2 size={23} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-black uppercase tracking-[.16em] text-[#176b4d]">Separate map segment</p>
            <h1 className="mt-1 text-3xl font-black tracking-tight">TalkBack map</h1>
          </div>
        </div>
        <p className="mt-3 text-sm leading-6 muted">A linear place map that follows normal TalkBack focus, swipe and activation controls.</p>
      </header>

      <div className="mt-5"><AccessibleMapGuide /></div>

      <Link href="/map" className="secondary mt-5 flex items-center justify-center gap-2">
        <MapIcon size={17} aria-hidden="true" /> Open visual map
      </Link>
    </div>
  );
}
