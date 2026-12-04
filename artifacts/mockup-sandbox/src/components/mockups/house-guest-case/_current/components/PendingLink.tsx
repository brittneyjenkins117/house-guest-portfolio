type Props = { label: string; href: string | null; pendingNote: string; testId: string; onClick?: () => void };

// A real link only when a verified URL exists; otherwise an explicit disabled state.
export function PendingLink({ label, href, pendingNote, testId, onClick }: Props) {
  if (href) {
    return <a className="pending-link is-live" href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} data-testid={testId}>{label}</a>;
  }
  return (
    <span className="pending-link">
      <button type="button" disabled aria-disabled="true" data-testid={testId}>{label}</button>
      <small>{pendingNote}</small>
    </span>
  );
}
