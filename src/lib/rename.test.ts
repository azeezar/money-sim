import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { defaultState, exportSave, getState, importSave, replaceState } from '../state/store';

// Storage keys ('money-sim-v2') and the bundle id (com.moneysim.app) keep the old name on purpose.
const OLD = /money ?sim(?!\.app)/i;
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|css)$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
  });
const strip = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

describe('the app is called IFD', () => {
  it('has no user-visible "Money Sim" left, outside comments', () => {
    const left = files('src').filter((f) => OLD.test(strip(readFileSync(f, 'utf8'))));
    for (const f of ['index.html', 'capacitor.config.ts', 'ios/App/App/Info.plist', 'PRIVACY.md', 'docs/app-store.md']) if (OLD.test(readFileSync(f, 'utf8'))) left.push(f);
    expect(left).toEqual([]);
  });

  it('makes IFD1 backup codes and still restores MS1 codes from before the rename', () => {
    replaceState({ ...defaultState(), onboarded: true, xp: 77 });
    const code = exportSave();
    expect(code.startsWith('IFD1:')).toBe(true);
    replaceState(defaultState());
    expect(importSave(code.replace('IFD1:', 'MS1:'))).toBe(true);
    expect(getState().xp).toBe(77);
    expect(importSave('MS1:not-a-save')).toBe(false);
  });
});
