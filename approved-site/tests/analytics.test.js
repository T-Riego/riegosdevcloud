import { expect, test } from 'vitest';
import { analyticsPath } from '../src/analytics.js';
test('retém UTMs e remove dados sensíveis do caminho de analytics',()=>{
  expect(analyticsPath('https://riegosdev.cloud/?utm_source=instagram&utm_medium=bio&utm_campaign=ponto&token=private&email=private#projetos')).toBe('/?utm_source=instagram&utm_medium=bio&utm_campaign=ponto#projetos');
});
