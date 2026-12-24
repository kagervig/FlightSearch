/** Marks a feature the backend doesn't support yet, and says what it would need. */

export function ProposalTag({ needs }: { needs: string }) {
  return (
    <p className="text-sm">
      <strong>Proposed feature.</strong> Needs {needs}.
    </p>
  );
}
