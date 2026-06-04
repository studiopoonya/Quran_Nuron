import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Clock, Compass, Gamepad2 } from 'lucide-react';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { to: '/',       icon: Home,     label: 'Beranda' },
  { to: '/quran',  icon: BookOpen, label: 'Quran'   },
  { to: '/shalat', icon: Clock,    label: 'Shalat'  },
  { to: '/qiblat', icon: Compass,  label: 'Qiblat'  },
  { to: '/game',   icon: Gamepad2, label: 'Game'    },
];

export function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden px-4"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 12px)' }}
    >
      <div
        className="flex items-center justify-around rounded-2xl px-1 py-2"
        style={{
          background: 'rgba(255,255,255,0.94)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          boxShadow:
            '0 -1px 0 rgba(30,58,138,0.06), 0 8px 32px rgba(30,58,138,0.10), 0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid rgba(255,255,255,0.8)',
        }}
      >
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'} className="flex-1">
            {({ isActive }) => (
              <div className="flex flex-col items-center gap-1 py-0.5">
                <div
                  className={cn(
                    'w-12 h-8 rounded-xl flex items-center justify-center transition-all duration-250',
                    isActive
                      ? 'bg-gradient-brand shadow-blue'
                      : 'bg-transparent'
                  )}
                >
                  <Icon
                    style={{ width: '18px', height: '18px' }}
                    className={cn(
                      'transition-all duration-250',
                      isActive ? 'text-white stroke-[2.5]' : 'text-gray-400 stroke-[1.75]'
                    )}
                  />
                </div>
                <span
                  className={cn(
                    'text-[9px] font-semibold leading-none transition-colors duration-200',
                    isActive ? 'text-primary-900' : 'text-gray-400'
                  )}
                >
                  {label}
                </span>
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
