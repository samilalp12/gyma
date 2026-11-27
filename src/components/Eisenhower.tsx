import { useEffect, useState } from 'react';
import { deleteTask, updateTask } from '../db/actions';
import type { Task } from '../db/types';
import { useData } from '../hooks/useAppData';
import { type Quadrant, quadrant, QUADRANT_INFO } from '../lib/eisenhower';
import { cn, Modal } from './ui';

const BADGE_STYLE: Record<Quadrant, string> = {
  1: 'border-danger/50 bg-danger-soft text-danger',
  // Ç2 en önemli çeyrek: dolu, belirgin
  2: 'border-accent bg-accent text-accent-ink',
  3: 'border-[#F59E0B]/50 bg-[#F59E0B]/10 text-[#F59E0B]',
  4: 'border-line text-muted',
};

/** Görevin çeyreğini gösteren küçük rozet; onClick verilirse düzenleme açar. */
export function QuadrantBadge({ task, onClick }: { task: Task; onClick?: () => void }) {
  const q = quadrant(task);
  const cls = cn(
    'inline-flex h-5 shrink-0 items-center rounded-md border px-1.5 text-[10px] font-semibold tabular-nums',
    BADGE_STYLE[q],
    onClick && 'cursor-pointer hover:brightness-110',
  );
  const title = `${QUADRANT_INFO[q].label}${onClick ? ' · düzenlemek için tıkla' : ''}`;
  return onClick ? (
    <button type="button" className={cls} onClick={onClick} title={title}>
      {QUADRANT_INFO[q].short}
    </button>
  ) : (
    <span className={cls} title={title}>
      {QUADRANT_INFO[q].short}
    </span>
  );
}

/** Tek tıkla "Önemli" / "Acil" anahtarları */
export function ImpUrgToggles({
  important,
  urgent,
  onChange,
  size = 'sm',
}: {
  important: boolean;
  urgent: boolean;
  onChange: (v: { important: boolean; urgent: boolean }) => void;
  size?: 'sm' | 'md';
}) {
  const btn = (label: string, on: boolean, next: { important: boolean; urgent: boolean }) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(next)}
      className={cn(
        'cursor-pointer rounded-lg border font-medium',
        size === 'sm' ? 'px-2 py-1.5 text-[11px]' : 'flex-1 px-3 py-2 text-sm',
        on ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted hover:text-fg',
      )}
    >
      {label}
    </button>
  );
  return (
    <div className={cn('flex shrink-0 gap-1', size === 'md' && 'w-full')}>
      {btn('Önemli', important, { important: !important, urgent })}
      {btn('Acil', urgent, { important, urgent: !urgent })}
    </div>
  );
}

/** Görev düzenleme: başlık + Önemli / Acil. */
export function TaskEditor({ taskId, onClose }: { taskId: string | null; onClose: () => void }) {
  const data = useData();
  // Toggle'lar anında kaydedildiği için görevi her render'da güncel veriden bul
  const task = taskId ? [...data.tasksByDate.values()].flat().concat(data.backlog).find((t) => t.id === taskId) : undefined;
  const [title, setTitle] = useState('');
  useEffect(() => {
    if (task) setTitle(task.title);
  }, [taskId]);
  if (!task) return null;
  const q = quadrant(task);

  return (
    <Modal open onClose={onClose} title="Görevi düzenle">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim() && title.trim() !== task.title) void updateTask(task.id, { title: title.trim() });
          onClose();
        }}
      >
        <input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} />
        <div>
          <ImpUrgToggles size="md" important={!!task.important} urgent={!!task.urgent} onChange={(v) => void updateTask(task.id, v)} />
          <div className="mt-2 flex items-center gap-2 text-xs text-muted">
            <QuadrantBadge task={task} /> {QUADRANT_INFO[q].label}
          </div>
                  </div>
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            className="text-xs text-muted hover:text-danger"
            onClick={() => {
              void deleteTask(task.id);
              onClose();
            }}
          >
            Görevi sil
          </button>
          <button type="submit" className="btn-primary">
            Kaydet
          </button>
        </div>
      </form>
    </Modal>
  );
}
