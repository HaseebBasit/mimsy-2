/** Crochet-edge divider between two coloured bands (from the Mimsy design). */
export function Scallop({ top, bottom }: { top: string; bottom: string }) {
  return (
    <div
      aria-hidden="true"
      className="m-scallop"
      style={{
        backgroundColor: bottom,
        backgroundImage: `radial-gradient(circle at 50% 0, ${top} 22px, transparent 23px)`,
      }}
    />
  );
}
