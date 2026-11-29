'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CornerDownLeft, TerminalSquare } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getProjects } from '@/services/project.service';

type Entry =
  | { id: number; kind: 'input'; text: string }
  | { id: number; kind: 'output'; key: string; vars?: Record<string, string | number> }
  | { id: number; kind: 'lines'; lines: string[] };

// Komut -> çeviri anahtarı (statik çıktılar)
const STATIC_RESPONSES: Record<string, string> = {
  help: 'miniTerminal.helpResponse',
  skills: 'miniTerminal.skillsResponse',
  now: 'miniTerminal.nowResponse',
  'sudo hire-me': 'miniTerminal.hireResponse',
};

export default function MiniTerminal() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<Entry[]>([]);
  const nextId = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  const makeId = () => nextId.current++;

  // Yeni çıktı geldiğinde en alta kaydır
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  async function runProjects(loadingId: number) {
    let result: Entry;
    try {
      const projects = await queryClient.fetchQuery({
        queryKey: ['terminal-projects'],
        queryFn: () => getProjects(),
        staleTime: 1000 * 60 * 5,
      });
      result =
        projects.length === 0
          ? { id: loadingId, kind: 'output', key: 'miniTerminal.projectsEmpty' }
          : { id: loadingId, kind: 'lines', lines: projects.map(p => `• ${p.title}`) };
    } catch {
      result = { id: loadingId, kind: 'output', key: 'miniTerminal.projectsError' };
    }
    // `clear` ile satır silindiyse map hiçbir şeyi değiştirmez; geç gelen yanıt ekrana sızmaz
    setHistory(current => current.map(entry => (entry.id === loadingId ? result : entry)));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = command.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!typed) return;
    setCommand('');

    if (typed === 'clear') {
      setHistory([]);
      return;
    }

    const input: Entry = { id: makeId(), kind: 'input', text: `visitor@portfolio:~$ ${typed}` };

    if (typed === 'projects') {
      const loadingId = makeId();
      setHistory(current => [
        ...current,
        input,
        { id: loadingId, kind: 'output', key: 'miniTerminal.projectsLoading' },
      ]);
      void runProjects(loadingId);
      return;
    }

    const key = STATIC_RESPONSES[typed];
    const output: Entry = key
      ? { id: makeId(), kind: 'output', key }
      : { id: makeId(), kind: 'output', key: 'miniTerminal.notFound', vars: { cmd: typed } };
    setHistory(current => [...current, input, output]);
  }

  return <div className="overflow-hidden rounded-[20px] border border-border bg-card">
    <div className="flex items-center gap-2 border-b border-border px-4 py-3"><TerminalSquare size={14} className="text-muted-foreground" /><span className="font-mono text-[10px] tracking-widest text-muted-foreground">{t('miniTerminal.interactiveTerminal')}</span><span role="status" className="ml-auto size-2 rounded-full bg-emerald-500" aria-label={t('miniTerminal.readyAria')} /></div>
    <div ref={logRef} aria-live="polite" className="max-h-72 min-h-32 space-y-2 overflow-y-auto p-4 font-mono text-xs leading-5 text-muted-foreground">
      <p className="break-words">{t('miniTerminal.welcome')}</p>
      {history.map(entry => {
        if (entry.kind === 'input') {
          return <p key={entry.id} className="break-words text-foreground">{entry.text}</p>;
        }
        if (entry.kind === 'lines') {
          return <div key={entry.id}>{entry.lines.map((line, i) => <p key={i} className="break-words">{line}</p>)}</div>;
        }
        return <p key={entry.id} className="break-words">{t(entry.key, entry.vars)}</p>;
      })}
    </div>
    <form onSubmit={submit} className="flex items-center gap-3 border-t border-border px-4 py-3"><label htmlFor="terminal-command" className="font-mono text-xs text-muted-foreground">$</label><input id="terminal-command" name="command" value={command} onChange={event => setCommand(event.target.value)} placeholder={t('miniTerminal.placeholder')} autoComplete="off" className="min-w-0 flex-1 bg-transparent font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 placeholder:text-muted-foreground" /><button aria-label={t('miniTerminal.runAria')} className="text-muted-foreground transition hover:text-foreground" type="submit"><CornerDownLeft size={15} /></button></form>
  </div>;
}