'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bookmark,
  Compass,
  Home,
  Luggage,
  MapPinned,
  Sparkles,
  UserRound,
} from 'lucide-react';

const items = [
  ['/', 'Home', Home],
  ['/discover', 'Discover', Compass],
  ['/map', 'Map', MapPinned],
  ['/trips', 'Trips', Luggage],
  ['/saved', 'Saved', Bookmark],
  ['/profile', 'Profile', UserRound],
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      <Link
        href="/ai"
        aria-label="Ask Roamly AI"
        className="fixed z-40 bottom-[58px] left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-[#163d30] text-white grid place-items-center shadow-[0_10px_30px_rgba(10,60,41,.35)] border-[5px] border-white max-[520px]:fixed"
      >
        <Sparkles size={23} aria-hidden="true" />
      </Link>
      <nav
        aria-label="Primary navigation"
        className="fixed z-30 bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[520px] bg-white/95 backdrop-blur border-t border-[#e7ece9] bottom-safe px-1 pt-2"
      >
        <div className="grid grid-cols-6">
          {items.map(([href, label, Icon]) => {
            const active = href === '/' ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-1 py-1 text-[9px] font-bold ${
                  active ? 'text-[#176b4d]' : 'text-[#87948e]'
                }`}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
