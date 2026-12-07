import React, { useEffect, useState } from 'react';
import { ExitFullscreenIcon, FullscreenIcon } from './Icons';

export const FullscreenToggle: React.FC = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      setError('');
    };

    document.addEventListener('fullscreenchange', syncFullscreenState);
    syncFullscreenState();

    return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
  }, []);

  const toggleFullscreen = async () => {
    setError('');

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.fullscreenEnabled) {
        await document.documentElement.requestFullscreen();
      } else {
        setError('Fullscreen is unavailable in this browser.');
      }
    } catch {
      setError('Fullscreen could not be changed. Check your browser settings.');
    }
  };

  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        aria-pressed={isFullscreen}
        title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        onClick={toggleFullscreen}
        className="btn-secondary inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl"
      >
        {isFullscreen ? (
          <ExitFullscreenIcon className="h-4 w-4" />
        ) : (
          <FullscreenIcon className="h-4 w-4" />
        )}
      </button>
      {error && (
        <span
          role="alert"
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-[#3B362F] bg-[#171614] px-3 py-2 text-xs leading-relaxed text-[#E7CFA0] shadow-xl"
        >
          {error}
        </span>
      )}
    </div>
  );
};
