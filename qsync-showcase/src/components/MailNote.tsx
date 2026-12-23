interface MailNoteProps {
  compact?: boolean;
}

/**
 * Ensures every mention of MAIL stays clearly distinguished from email.
 */
export function MailNote({ compact = false }: MailNoteProps) {
  return (
    <span className="inline-flex items-baseline gap-1">
      <strong className="font-semibold text-teal-300">MAIL</strong>
      <span className={compact ? 'text-[0.82em] text-slate-400 font-normal' : 'text-xs text-slate-400 font-normal'}>
        (mạng lưới dự phòng, không phải email)
      </span>
    </span>
  );
}

