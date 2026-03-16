export function Footer() {
  const year = new Date().getFullYear();
  const utm = encodeURIComponent(window.location.hostname);
  return (
    <footer className="border-t border-border mt-16 py-8 text-center text-sm text-muted-foreground">
      <p>🚴 Bike Sawari &mdash; अपनी सवारी, अपनी मर्जी</p>
      <p className="mt-1">
        &copy; {year}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${utm}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </p>
    </footer>
  );
}
