
'use client';

import { useState, useEffect } from 'react';

type Status = 'idle' | 'loading' | 'ready' | 'error';
type ScriptElt = HTMLScriptElement | null;

export function useScript(src: string, isModule: boolean = false): Status {
  const [status, setStatus] = useState<Status>(src ? 'loading' : 'idle');

  useEffect(() => {
    if (!src) {
      setStatus('idle');
      return;
    }

    let script: ScriptElt = document.querySelector(`script[src="${src}"]`);

    if (!script) {
      script = document.createElement('script');
      script.src = src;
      script.async = true;
      if (isModule) {
        script.type = 'module';
      }
      script.setAttribute('data-status', 'loading');
      document.body.appendChild(script);

      const setAttributeFromEvent = (event: Event) => {
        const newStatus = event.type === 'load' ? 'ready' : 'error';
        script?.setAttribute('data-status', newStatus);
        setStatus(newStatus);
      };

      script.addEventListener('load', setAttributeFromEvent);
      script.addEventListener('error', setAttributeFromEvent);
      
      return () => {
        script?.removeEventListener('load', setAttributeFromEvent);
        script?.removeEventListener('error', setAttributeFromEvent);
      };

    } else {
        const currentStatus = script.getAttribute('data-status') as Status;
        if (currentStatus === 'ready' || currentStatus === 'error') {
            setStatus(currentStatus);
        } else {
             const setStateFromEvent = (event: Event) => {
                setStatus(event.type === 'load' ? 'ready' : 'error');
            };
            script.addEventListener('load', setStateFromEvent);
            script.addEventListener('error', setStateFromEvent);

            return () => {
                script?.removeEventListener('load', setStateFromEvent);
                script?.removeEventListener('error', setStateFromEvent);
            };
        }
    }
  }, [src, isModule]);

  return status;
}
