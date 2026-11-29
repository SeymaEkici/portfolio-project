'use client';

import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CareerTimeline from '@/components/CareerTimeline';
import ContactForm from '@/components/ContactForm';
import FeaturedProjects from '@/components/FeaturedProjects';
import SiteHeader from '@/components/SiteHeader';
import MiniTerminal from '@/components/MiniTerminal';
import { useLanguage } from '@/components/providers/LanguageProvider';
import HeroRipple from '@/components/HeroRipple';

export default function HomePage() {
  const { t } = useLanguage();

  const skills = [
    { group: t('skillsGroups.languages'), items: ['TypeScript', 'JavaScript', 'SQL', 'HTML / CSS'] },
    { group: t('skillsGroups.frontend'), items: ['React', 'Next.js', 'Tailwind CSS', 'TanStack Query'] },
    { group: t('skillsGroups.backend'), items: ['Node.js', 'Express', 'REST APIs', 'PostgreSQL'] },
    { group: t('skillsGroups.practice'), items: ['Clean architecture', 'Testing', 'Git', 'CI / CD'] },
  ];

  return (
    <>
      <a href="#top" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-background focus:text-foreground focus:px-4 focus:py-2 focus:rounded-md focus:border focus:border-border">{t('header.skipToContent')}</a>
      <SiteHeader />
      <main id="top" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <section className="relative isolate flex min-h-[620px] flex-col items-center justify-center border-b border-border py-20 text-center lg:py-28">
          <div className="relative z-10 flex flex-col items-center max-w-3xl mx-auto">
            <h1 className="text-balance text-4xl font-medium tracking-tight sm:text-6xl lg:text-7xl space-y-2">
              <span className="block text-foreground">{t('hero.greeting')}</span>
              <span className="block text-muted-foreground mt-2 text-3xl font-normal sm:text-5xl lg:text-6xl">{t('hero.titleSuffix')}</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              {t('hero.description')}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button variant="default" render={<a href="#projects" />}>{t('hero.ctaProjects')} <ArrowUpRight size={15} /></Button>
              <Button variant="outline" render={<a href="#contact" />}>{t('hero.ctaContact')} <ArrowDown size={15} /></Button>
            </div>
          </div>
          <HeroRipple />
        </section>

        <div id="career" className="scroll-mt-24">
          <CareerTimeline />
        </div>

        <section id="projects" className="scroll-mt-24 py-20 sm:py-24">
          <SectionHeading title={t('sections.selectedWork.title')} />
          <FeaturedProjects />
        </section>

        <section id="experience" className="scroll-mt-24 border-t border-border py-20 sm:py-24">
          <SectionHeading title={t('sections.experience.title')} />
          <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
            <div className="border-l border-border pl-6">
              <h3 className="text-balance text-lg font-medium">{t('experienceBlock.roleTitle')}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{t('experienceBlock.roleDescription')}</p>
            </div>
            <div id="skills" className="scroll-mt-24 grid gap-x-7 gap-y-10 sm:grid-cols-2">
              {skills.map(({ group, items }) => (
                <div key={group}>
                  <h3 className="border-b border-border pb-3 text-sm font-medium text-foreground">{group}</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {items.map(item => (
                      <li key={item} className="rounded-[8px] border border-border bg-card px-3 py-1.5 text-xs text-foreground">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="lab" className="scroll-mt-24 border-t border-zinc-200 py-20 dark:border-zinc-800 sm:py-24">
          <SectionHeading title={t('sections.lab.title')} note={t('sections.lab.note')} />
          <MiniTerminal />
        </section>

        <section id="contact" className="scroll-mt-24 border-t border-zinc-200 py-20 dark:border-zinc-800 sm:py-24">
          <SectionHeading title={t('sections.contact.title')}/>
          <ContactForm />
        </section>
      </main>
    </>
  );
}

function SectionHeading({ title, note }: { title: string; note?: string }) {
  return <div className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><h2 className="text-balance text-3xl font-medium tracking-tight sm:text-4xl">{title}</h2></div>{note && <p className="max-w-sm text-sm text-zinc-500">{note}</p>}</div>;
}