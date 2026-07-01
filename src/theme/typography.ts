import { Platform, TextStyle } from 'react-native';

/**
 * Two type voices:
 *  - `ui`: clean, slightly rounded sans-serif for chrome.
 *  - `journal`: a light serif for species names, to feel like a
 *    naturalist's field journal.
 *
 * Uses platform system fonts (no bundled font files) so the app ships
 * with real typography and no asset loading step.
 */

const sans = Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' });
const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

export const fonts = {
  sans,
  serif,
} as const;

export const type: Record<string, TextStyle> = {
  hero: { fontFamily: serif, fontSize: 34, fontWeight: '600', letterSpacing: 0.2 },
  journalTitle: { fontFamily: serif, fontSize: 26, fontWeight: '600' },
  journalItalic: { fontFamily: serif, fontSize: 16, fontStyle: 'italic' },
  title: { fontFamily: sans, fontSize: 22, fontWeight: '700' },
  heading: { fontFamily: sans, fontSize: 17, fontWeight: '700', letterSpacing: 0.2 },
  body: { fontFamily: sans, fontSize: 15, fontWeight: '400', lineHeight: 22 },
  label: { fontFamily: sans, fontSize: 13, fontWeight: '600', letterSpacing: 0.4 },
  caption: { fontFamily: sans, fontSize: 12, fontWeight: '500', letterSpacing: 0.3 },
};
