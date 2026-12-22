/**
 * Target for A6. A script may rewrite [data-scramble-visual]. Screen readers
 * read the second span, which nothing touches.
 */
export function ScrambleText({
  children,
  trigger,
}: {
  children: string;
  /** "hover": the closest link or project row. "view": first time on screen. */
  trigger: "hover" | "view";
}) {
  return (
    <span data-scramble={trigger}>
      <span aria-hidden="true" data-scramble-visual="">
        {children}
      </span>
      <span className="sr-only">{children}</span>
    </span>
  );
}
