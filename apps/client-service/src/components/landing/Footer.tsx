export function Footer() {
  return (
    <footer className="flex gap-4 text-[12px] text-muted-foreground">
      <a
        href="https://github.com/itsNRizky"
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors hover:text-foreground"
      >
        GitHub
      </a>
      <span className="text-border">·</span>
      <a
        href="https://nrizky.com"
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors hover:text-foreground"
      >
        Portfolio
      </a>
    </footer>
  );
}
