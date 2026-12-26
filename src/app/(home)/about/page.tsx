import type { Metadata } from 'next';
import { Code2, ExternalLink, Globe, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: '关于',
  description: '关于数值分析 DGEM502 期末复习站的内容、前端制作团队与开源仓库。',
};

const repoUrl = 'https://github.com/SmartisanNaive/DGEM502-SUAT-Course';

interface Contributor {
  name: string;
  role: string;
  avatar: string;
  email: string;
  homepage?: string;
  homepageLabel?: string;
  summary: string;
}

const contributors: Contributor[] = [
  {
    name: 'Long Fei',
    role: '内容作者',
    avatar: '/avatars/long-fei.jpg',
    email: 'slh13686020647@163.com',
    summary: '整理课程讲义，分析期末重点题，建立期末重点题题库并编写解题步骤。',
  },
  {
    name: 'Baice',
    role: '前端与交互',
    avatar: '/avatars/baice.jpg',
    email: 'jianghanchn@vip.qq.com',
    homepage: 'https://github.com/SmartisanNaive',
    homepageLabel: 'github.com/SmartisanNaive',
    summary: '站点前端以及数值演示绘图设计。',
  },
  {
    name: 'Sunnyglow',
    role: '重点资料支持',
    avatar: '/avatars/sunnyglow.jpg',
    email: 'hilljump2025@gmail.com',
    summary: '提供课堂讲授与期末复习重点题目参考。',
  },
];

export default function AboutPage() {
  return (
    <main className="review-shell compact">
      <div className="mb-8">
        <h1>关于本站</h1>
      </div>

      <section aria-labelledby="team-heading">
        <div className="section-heading">
          <h2 id="team-heading">制作团队</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {contributors.map((person) => (
            <article
              key={person.name}
              className="paper !mb-0 flex flex-col justify-between gap-5"
            >
              <div className="flex items-start gap-4">
                <img
                  src={person.avatar}
                  alt={`${person.name} 的头像`}
                  width={76}
                  height={76}
                  className="size-[76px] shrink-0 rounded-full border border-fd-border bg-fd-background object-cover"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <h3 className="font-kami-serif text-xl font-semibold leading-snug text-fd-foreground">
                      {person.name}
                    </h3>
                    <span className="text-xs font-medium text-fd-primary">{person.role}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                    {person.summary}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-fd-border pt-4 text-sm">
                <a
                  href={`mailto:${person.email}`}
                  className="inline-flex items-center gap-2 break-all text-fd-primary"
                >
                  <Mail size={15} className="shrink-0" />
                  <span>{person.email}</span>
                </a>
                {person.homepage && (
                  <a
                    href={person.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 break-all text-fd-primary"
                  >
                    <Globe size={15} className="shrink-0" />
                    <span>{person.homepageLabel ?? person.homepage}</span>
                    <ExternalLink size={13} className="shrink-0 opacity-75" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="opensource-heading" className="mt-10">
        <div className="section-heading">
          <h2 id="opensource-heading">开源仓库</h2>
        </div>

        <article className="paper !mb-0 flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-fd-muted-foreground">
            本站的讲义内容、习题库与交互演示代码均开源托管于 GitHub，欢迎查阅源码、参与勘误或提出改进建议。
          </p>
          <div className="actions border-t border-fd-border pt-4">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-fd-primary"
            >
              <Code2 size={15} className="shrink-0" />
              <span>github.com/SmartisanNaive/DGEM502-SUAT-Course</span>
              <ExternalLink size={13} className="shrink-0 opacity-75" />
            </a>
            <a
              href={`${repoUrl}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-fd-primary"
            >
              <span>问题反馈与勘误 (Issues)</span>
              <ExternalLink size={13} className="shrink-0 opacity-75" />
            </a>
          </div>
        </article>
      </section>
    </main>
  );
}
