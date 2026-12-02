import type { SlideProps } from './types';

export function PersonaSlide({ stats }: SlideProps) {
  return <pre className="tb-glass overflow-auto rounded-3xl p-4 font-mono text-xs text-tb-muted">Persona slide (to be built){'\n'}{JSON.stringify(stats.totals, null, 2)}</pre>;
}
