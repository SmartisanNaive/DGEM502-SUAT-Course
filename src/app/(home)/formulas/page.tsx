'use client';
import {Suspense,useState} from 'react';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {names,topics} from '@/lib/review';
import {MathText} from '@/components/MathText';
import {PaperSelect} from '@/components/ui/PaperSelect';
import {Spoiler} from '@/components/ui/SpoilerText';
const formulas=[
 ['1.2','绝对误差与相对误差',String.raw`|e|=|x^*-x|,\quad |e_r|=\frac{|e|}{|x|}`,'真值非零时才可算相对误差，留意题目指定的分母。'],
 ['1.3','一阶误差传播',String.raw`\Delta f\approx\sum_i \frac{\partial f}{\partial x_i}\Delta x_i`,'小扰动下作线性近似，估计最坏情况时各项取绝对值再相加。'],
 ['1.6','秦九韶算法',String.raw`b_n=a_n,\quad b_k=a_k+x b_{k+1},\quad P(x)=b_0`,'按降幂排列，缺项要补零。'],
 ['2.3','Lagrange 插值',String.raw`L_n(x)=\sum_{i=0}^n y_i\prod_{j\ne i}\frac{x-x_j}{x_i-x_j}`,'节点互异。代入任一节点，结果应等于对应函数值。'],
 ['2.4','Newton 差商',String.raw`f[x_0,\ldots,x_k]=\frac{f[x_1,\ldots,x_k]-f[x_0,\ldots,x_{k-1}]}{x_k-x_0}`,'差商表每列少一项，用各阶首项构造 Newton 多项式。'],
 ['2.5','插值余项',String.raw`R_n(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}\prod_{i=0}^{n}(x-x_i)`,'在包含节点和求值点的区间上要求足够光滑。'],
 ['3.4','最小二乘正规方程',String.raw`A^TAc=A^Tb`,'离散拟合中 A 的每列对应一个基函数。列满秩时解唯一。'],
 ['3.5','正交基投影系数',String.raw`c_k=\frac{\langle f,\phi_k\rangle}{\langle\phi_k,\phi_k\rangle}`,'基函数两两正交。内积与权函数、积分区间有关。'],
 ['4.3','Simpson 求积',String.raw`S=\frac{b-a}{6}\left[f(a)+4f\left(\frac{a+b}{2}\right)+f(b)\right]`,'单个区间，三次代数精度。中点权重是 4。'],
 ['4.4','代数精度检验',String.raw`\sum_i A_i x_i^k=\frac{b^{k+1}-a^{k+1}}{k+1}`,'从 k = 0 依次检验，第一次失败的次数减一即为代数精度。'],
 ['4.7','复合梯形与 Simpson 误差界',String.raw`|E_T|\le\frac{b-a}{12}h^2M_2,\quad |E_S|\le\frac{b-a}{180}h^4M_4`,'M 为对应阶导数绝对值上界。h 为等分小区间长度，Simpson 的小区间数须为偶数。'],
 ['5.3','LU 分解',String.raw`A=LU,\quad Ly=b,\quad Ux=y`,'先前代再回代。若 PA = LU，右端也要换为 Pb。'],
 ['5.4','矩阵诱导范数',String.raw`\|A\|_1=\max_j\sum_i|a_{ij}|,\quad \|A\|_\infty=\max_i\sum_j|a_{ij}|`,'一范数看列，无穷范数看行。'],
 ['5.5','矩阵条件数',String.raw`\kappa(A)=\|A\|\,\|A^{-1}\|`,'要求 A 可逆，两项使用同一矩阵范数。'],
 ['6.3','Jacobi 与 Gauss–Seidel',String.raw`B_J=D^{-1}(L+U),\quad B_{GS}=(D-L)^{-1}U`,'这里约定 A = D − L − U，注意拆分的符号。'],
 ['6.4','迭代收敛判据',String.raw`x^{(k+1)}=Bx^{(k)}+g,\quad\rho(B)<1`,'对任意初值收敛到唯一不动点的充要条件。检查迭代矩阵 B。'],
 ['7.2','二分法误差界',String.raw`|x_n-x^*|\le (b-a)/2^n`,'连续函数的初始区间两端异号，第一个中点记为 x₁。'],
 ['7.5','Newton 求根',String.raw`x_{k+1}=x_k-\frac{f(x_k)}{f'(x_k)}`,'要求迭代点导数非零。光滑函数在单根附近通常二阶收敛，重根通常只线性收敛。'],
 ['8.4','特征值与谱半径',String.raw`\det(\lambda I-A)=0,\quad\rho(A)=\max_i|\lambda_i|`,'取特征值的最大模，注意负数和复数。'],
 ['9.2','改进 Euler 法',String.raw`p=y_n+hf_n,\quad y_{n+1}=y_n+\frac h2[f_n+f(x_{n+1},p)]`,'先显式预测，再用起点和预测终点的平均斜率校正。'],
 ['9.4','显式 Euler 绝对稳定性',String.raw`y'=\lambda y,\quad |1+h\lambda|<1`,'解要求衰减时用严格不等式。负实特征值对应 0 < h < 2/|λ|。'],
];
function Catalog() {
  const params = useSearchParams();
  const [chapter, setChapter] = useState(params.get('chapter') || '');
  const [search, setSearch] = useState('');
  const [quiz, setQuiz] = useState(params.has('quiz'));
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const chapterOptions = [
    { value: '', label: '全部章节' },
    ...names.map((n, i) => ({ value: String(i + 1), label: `${String(i + 1).padStart(2, '0')} · ${n}` })),
  ];

  const query = search.trim().toLowerCase();
  const list = formulas.filter(([key, title, , note]) =>
    (!chapter || key.startsWith(`${chapter}.`)) &&
    (title + note + names[Number(key[0]) - 1]).toLowerCase().includes(query),
  );

  return (
    <main className="review-shell compact">
      <h1>公式速查</h1>
      <div className="actions formulas-toolbar my-6">
        <input
          placeholder="搜索名称、条件或算法"
          aria-label="搜索公式"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <PaperSelect ariaLabel="章节" value={chapter} onChange={setChapter} options={chapterOptions} />
        <button
          className="secondary"
          aria-pressed={quiz}
          onClick={() => {
            setQuiz(!quiz);
            setRevealed({});
          }}
        >
          {quiz ? '显示全部' : '默写模式'}
        </button>
        {quiz && Object.values(revealed).some(Boolean) && (
          <button className="secondary" onClick={() => setRevealed({})}>
            重新遮住
          </button>
        )}
      </div>
      {!list.length && <p>没有匹配的公式。</p>}
      {list.map(([key, title, tex, note]) => {
        const topic = topics.find(t => t.key === key)!;
        const body = (
          <>
            <MathText text={`$$${tex}$$`} />
            <p>{note}</p>
          </>
        );
        return (
          <article className="paper" key={key}>
            <small>第 {topic.chapter} 章 · {topic.title}</small>
            <h2>{title}</h2>
            {quiz ? (
              <Spoiler
                block
                className="mt-3"
                revealed={Boolean(revealed[key])}
                onRevealedChange={next => setRevealed(prev => ({ ...prev, [key]: next }))}
                label={`公式「${title}」已隐藏，点击揭晓`}
              >
                {body}
              </Spoiler>
            ) : body}
            <div className="actions mt-5">
              <Link href={topic.href}>查看讲义 ↗</Link>
              {topic.ids.length > 0 && <Link href={`/practice?ids=${topic.ids.join(',')}`}>练习 {topic.ids.length} 题 →</Link>}
            </div>
          </article>
        );
      })}
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Catalog />
    </Suspense>
  );
}
