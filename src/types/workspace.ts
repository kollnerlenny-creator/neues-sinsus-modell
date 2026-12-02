export type WorkspaceView = '3d' | 'flow' | 'milieus' | 'analysis' | 'selftest';

export function resolveWorkspaceViewFromHref(href: string): WorkspaceView {
  switch (href) {
    case '#aufspaltung':
      return 'flow';
    case '#milieus-detail':
      return 'milieus';
    case '#transformation':
    case '#verteilung':
      return 'analysis';
    case '#selbsttest':
      return 'selftest';
    case '#modell-3d':
    default:
      return '3d';
  }
}
