import { expect, test } from 'bun:test';
import { iterate, observations, residuals, surfaces } from '../src/components/demos/surfaceModels';

test('最小二乘的残差与两个基函数正交，最小平方和仍为 1.5', () => {
  const { minimum, value } = surfaces.fit;
  const r = residuals(...minimum);
  expect(r.reduce((sum, v) => sum + v, 0)).toBeCloseTo(0);
  expect(r.reduce((sum, v, i) => sum + observations[i][0] * v, 0)).toBeCloseTo(0);
  expect(value(...minimum)).toBeCloseTo(1.5);
  for (const a of [0, 0.5, 1.5, 3]) {
    for (const b of [0.5, 2, 3.5]) {
      expect(value(a, b)).toBeCloseTo(2 * (a - 1.5) ** 2 + 3 * (b - 2) ** 2 + 1.5);
    }
  }
});

test('Jacobi 用旧值，Gauss–Seidel 用新值，两种方法在示例方程组上收敛', () => {
  const { minimum, value } = surfaces.iteration;
  expect(value(...minimum)).toBe(0);
  for (const method of ['Jacobi', 'Gauss–Seidel']) {
    const path = iterate(method, 8);
    expect(path).toHaveLength(9);
    expect(path[0]).toEqual([0, 0]);
    expect(path[1]).toEqual([1.5, method === 'Jacobi' ? 5 / 3 : 2 / 3]);
    for (let i = 1; i < path.length; i++) {
      expect(value(...path[i])).toBeLessThan(value(...path[i - 1]));
    }
    expect(value(...path[8])).toBeLessThan(0.001);
  }
});
