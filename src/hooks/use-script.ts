
'use client';
import { useState, useEffect } from 'react';

type ScriptStatus = 'idle' | 'loading' | 'ready' | 'error';
type ScriptType = 'text/javascript' | 'module';

// Use a simple object to cache script status
const scriptCache: { [src: string]: ScriptStatus } = {};

export function useScript(src: string, type: ScriptType = 'text/javascript'): ScriptStatus {
  const [status, setStatus] = useState<ScriptStatus>(() => {
    // Return cached status if it exists, otherwise idle
    return scriptCache[src] || 'idle';
  });

  useEffect(() => {
    // If the script is already ready, error, or loading, don't do anything
    if (status !== 'idle') {
      return;
    }

    // Set status to loading
    setStatus('loading');
    scriptCache[src] = 'loading';

    // Find script element if it already exists
    let scriptEl = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement;

    const handleLoad = () => {
      scriptCache[src] = 'ready';
      setStatus('ready');
    };

    const handleError = () => {
      // If error, remove from cache to allow retries
      delete scriptCache[src];
      setStatus('error');
    };

    if (!scriptEl) {
      // If script doesn't exist, create and append it
      scriptEl = document.createElement('script');
      scriptEl.src = src;
      scriptEl.async = true;
      scriptEl.type = type;
      scriptEl.addEventListener('load', handleLoad);
      scriptEl.addEventListener('error', handleError);
      document.body.appendChild(scriptEl);
    } else {
       // If script exists, it might be in a loading state from another component
       // Re-attach listeners to be notified when it's done
       scriptEl.addEventListener('load', handleLoad);
       scriptEl.addEventListener('error', handleError);
    }

    // Cleanup function to remove event listeners
    return () => {
      if (scriptEl) {
        scriptEl.removeEventListener('load', handleLoad);
        scriptEl.removeEventListener('error', handleError);
      }
    };
  }, [src, type, status]); // Depend on status to re-evaluate only when it's 'idle'

  return status;
}
