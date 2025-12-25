
import { BrainCircuit } from 'lucide-react';
import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <BrainCircuit className="h-6 w-6 text-primary" {...props} />
  );
}
