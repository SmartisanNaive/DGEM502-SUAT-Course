<div align="center">
  <img src="public/logo.png" alt="数值分析 DGEM502 Logo" width="96" />
  <h1>数值分析 DGEM502 · 在线复习指南</h1>
  <p>
    面向 SUAT <strong>DGEM502（数值分析）</strong> 的交互式课程讲义、公式速查与在线刷题站点
  </p>
  <p>
    <a href="https://mathcourse.phd4life.com">
      <img src="https://img.shields.io/badge/在线访问-mathcourse.phd4life.com-1b365d?style=for-the-badge&logo=cloudflare&logoColor=white" alt="在线访问 mathcourse.phd4life.com" />
    </a>
  </p>
</div>

---

## 在线学习地址

无需任何本地安装或配置，直接打开浏览器即可阅读全部讲义、操作交互式图像与刷题：

> **🌐 [https://mathcourse.phd4life.com](https://mathcourse.phd4life.com)**（托管于 Cloudflare，支持离线缓存与移动端浏览）

---

## 站点预览

<table>
  <tr>
    <td width="50%" align="center">
      <img src=".github/assets/preview-home.png" alt="复习首页与章节导航" />
      <br />
      <sub><b>复习首页</b> · 学习进度总览、按章入口与 90 分钟自测</sub>
    </td>
    <td width="50%" align="center">
      <img src=".github/assets/preview-demo.png" alt="交互式数值实验演示" />
      <br />
      <sub><b>交互式讲义</b> · 可拖动参数实时观察 Runge 现象与算法收敛</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src=".github/assets/preview-practice.png" alt="章节刷题与星级题库" />
      <br />
      <sub><b>章节刷题</b> · 137 道精选习题与 39 道五星核心题</sub>
    </td>
    <td width="50%" align="center">
      <img src=".github/assets/preview-formulas.png" alt="核心公式速查与默写" />
      <br />
      <sub><b>公式速查</b> · 21 条核心公式，支持按章筛选与默写遮挡模式</sub>
    </td>
  </tr>
</table>

---

## 内容概览

- **9 章系统讲义（64 个知识点）**：结合 KaTeX 公式排版、考前速览与核心记忆卡片，支持全文检索（`⌘K` / `Ctrl+K`）。
- **交互式图像演示**：内置插值振荡、函数逼近、正交多项式、矩阵迭代与谱半径、牛顿法求根、ODE 稳定域等可交互实验。
- **分级题库与错题本（137 题）**：覆盖全部 9 章，支持按「五星必刷 / 未做题 / 待巩固」筛选、90 分钟限时自测与本地进度记录。
- **公式速查与默写**：支持关键词搜索、一键切换「默写模式」，并可直接跳转对应讲义与练习题。

<details>
<summary><b>查看 9 章课程目录</b></summary>

| 章节 | 主题 | 核心内容 |
| :---: | :--- | :--- |
| **01** | 误差与算法稳定性 | 误差来源、有效数字、误差传播、条件数与数值计算四原则 |
| **02** | 插值法 | Lagrange 插值、均差与 Newton 插值、插值余项、Chebyshev 节点、分段低次插值 |
| **03** | 函数逼近与正交多项式 | 函数范数与内积、最佳一致逼近、最小二乘正规方程、Legendre 与 Chebyshev 多项式 |
| **04** | 数值积分与数值微分 | 插值型求积、中点/梯形/Simpson 公式、代数精度、复合求积与数值微分 |
| **05** | 线性方程组的直接解法 | 高斯消元、列主元策略、LU 分解、向量与矩阵范数、条件数与追赶法 |
| **06** | 线性方程组的迭代解法 | Jacobi、Gauss–Seidel、SOR 迭代法、迭代矩阵谱半径与收敛充分条件 |
| **07** | 非线性方程求根 | 二分法、不动点迭代与压缩映射、收敛阶、Newton 法及其重根修正 |
| **08** | 特征值（简要） | 特征值与特征向量、特征方程、迹与行列式、谱半径及与条件数的联系 |
| **09** | 常微分方程初值问题 | 显式/隐式 Euler、改进 Euler、经典 RK4、局部截断误差与绝对稳定域 |

</details>

---

## 制作团队

- **Long Fei** — 课程讲义整理、期末重点题分析与题库解析编写
- **Baice**（[@SmartisanNaive](https://github.com/SmartisanNaive)）— 站点前端设计与交互式数值演示开发
- **Sunnyglow** — 提供课堂讲授与期末重点题目参考

---

## 致谢

本站的构建与交互实现得益于以下开源项目与平台：

- **框架与文档**：[Next.js](https://nextjs.org)、[React](https://react.dev)、[Fumadocs](https://fumadocs.dev)、[Tailwind CSS](https://tailwindcss.com)
- **数学排版与交互绘图**：[KaTeX](https://katex.org)、[Mafs](https://mafs.dev)、[MathBox](https://github.com/unconed/mathbox)、[Three.js](https://threejs.org)
- **图标与界面组件**：[Lucide](https://lucide.dev)、`@meowsora/bloub-react`
- **静态托管与部署**：[Cloudflare Workers](https://workers.cloudflare.com)
