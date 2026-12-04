/** Préparation commune des tests : jest-dom, axe (accessibilité), langue française par défaut, état propre entre deux tests. */
import '@testing-library/jest-dom/vitest';
import * as axeMatchers from 'vitest-axe/matchers';
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { endSession } from '../../src/shared/api/auth-session';

expect.extend(axeMatchers);

beforeEach(() => {
  Object.defineProperty(navigator, 'language', { value: 'fr-FR', configurable: true });
  window.localStorage.clear();
  endSession();
});

afterEach(() => {
  vi.unstubAllGlobals();
});
