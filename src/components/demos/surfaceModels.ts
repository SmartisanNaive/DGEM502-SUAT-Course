export type Pair = [number, number];
export type Method = 'Jacobi' | 'Gauss–Seidel';
export type EigenShape = 'spd' | 'semi' | 'saddle';

export const observations: Pair[] = [[-1, 1], [0, 1], [1, 4]];
export function residuals(a: number, b: number) {
  return observations.map(([x, y]) => y - (a * x + b));
}

export const eigenPresets: Record<EigenShape, { label: string; l1: number; l2: number; desc: string }> = {
  spd: { label: '正定（λ₁=2, λ₂=1）', l1: 2, l2: 1, desc: '所有特征值 > 0，曲面呈碗状，原点是唯一最低点。' },
  semi: { label: '半正定（λ₁=2, λ₂=0）', l1: 2, l2: 0, desc: '有零特征值 λ₂ = 0，沿 x₂ 方向变成一条平底槽，解不再唯一。' },
  saddle: { label: '不定（λ₁=2, λ₂=−1.5）', l1: 2, l2: -1.5, desc: '特征值一正一负，曲面变成马鞍：一个方向往上翘，另一个方向往下塌。' },
};

export const surfaces = {
  fit: {
    axes: ['a', 'b', 'S'],
    minimum: [1.5, 2] as Pair,
    radius: 1.5,
    height: 13,
    yRange: [0, 13] as Pair,
    value: (a: number, b: number) => residuals(a, b).reduce((sum, r) => sum + r * r, 0),
  },
  iteration: {
    axes: ['x₁', 'x₂', 'E'],
    minimum: [1, 1] as Pair,
    radius: 1.2,
    height: 8,
    yRange: [0, 8] as Pair,
    value: (x: number, y: number) => {
      const u = x - 1, v = y - 1;
      return 2 * u * u + 2 * u * v + 1.5 * v * v;
    },
  },
  eigen: {
    axes: ['x₁', 'x₂', 'Q'],
    minimum: [0, 0] as Pair,
    radius: 1.4,
    height: 4.5,
    yRange: [-2.2, 4.5] as Pair,
    value: (x: number, y: number, shape: EigenShape = 'spd') => {
      const { l1, l2 } = eigenPresets[shape];
      return 0.5 * (l1 * x * x + l2 * y * y);
    },
  },
};

export function iterate(method: Method, steps: number) {
  const path: Pair[] = [[0, 0]];
  for (let k = 0; k < steps; k++) {
    const [x, y] = path[k];
    const nextX = (6 - 2 * y) / 4;
    path.push([nextX, (5 - 2 * (method === 'Jacobi' ? x : nextX)) / 3]);
  }
  return path;
}
