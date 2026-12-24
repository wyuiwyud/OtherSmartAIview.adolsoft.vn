interface MailNoteProps {
  /** Only show full "(lưới dự phòng, không phải email)" on first appearance. */
  firstMention?: boolean;
}

export function MailNote({ firstMention = false }: MailNoteProps) {
  if (firstMention) {
    return (
      <span>
        <strong className="font-semibold text-[#0F6A62]">MAIL</strong>{' '}
        <span className="font-normal text-[#5C5A55]">
          (lưới dự phòng, không phải email)
        </span>
      </span>
    );
  }
  return <strong className="font-semibold text-[#0F6A62]">MAIL</strong>;
}
