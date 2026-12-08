import { loadFont as loadBeVietnamPro } from '@remotion/google-fonts/BeVietnamPro';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';

// Pre-load Vietnamese + Latin subsets so Remotion waits before rendering
loadBeVietnamPro('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['vietnamese', 'latin'],
});

loadJetBrainsMono('normal', {
  weights: ['500', '700'],
  subsets: ['vietnamese', 'latin'],
});

export const FONT_HEADING = 'Be Vietnam Pro';
export const FONT_MONO = 'JetBrains Mono';
