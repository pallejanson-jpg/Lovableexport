
import { useState, useEffect } from 'react';

type ScriptStatus = 'idle' | 'loading' | 'ready' | 'error';
type ScriptType = 'text/javascript' | 'module';

// Keep track of scripts that are already added to the DOM
const loadedScripts: Record<string, ScriptStatus> = {};

export function useScript(src: string, type: ScriptType = 'text/javascript'): ScriptStatus {
  const [status, setStatus] = useState<ScriptStatus>(() => {
    // Check initial status from our cache
    return loadedScripts[src] || 'idle';
  });

  useEffect(() => {
    // Only run if the script is idle
    if (status !== 'idle') {
      return;
    }

    // Find the script tag if it already exists
    let script = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement;

    if (script) {
      // If script exists, update our cache and local state based on its readyState or our cache
      const currentStatus = loadedScripts[src] || 'loading'; // Assume loading if not fully ready
      setStatus(currentStatus);
      if (currentStatus === 'ready') {
        return; // Already loaded
      }
    } else {
      // Create and append the script tag
      script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.type = type;
      document.body.appendChild(script);

      // Mark as loading in our cache
      loadedScripts[src] = 'loading';
      setStatus('loading');
    }

    const handleLoad = () => {
      loadedScripts[src] = 'ready';
      setStatus('ready');
    };

    const handleError = () => {
      delete loadedScripts[src]; // Allow retries
      setStatus('error');
    };

    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);

    // Cleanup function
    return () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
    };
  }, [src, type, status]); // Rerun effect if src, type, or status changes from idle

  return status;
}
