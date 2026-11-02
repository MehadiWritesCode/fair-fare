export default function Footer({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return <p className="muted text-xs">© 2026 Md. Mehadi Hasan</p>;
  }

  return (
    <footer className="site-footer">
      <p className="font-semibold">© 2026 Md. Mehadi Hasan</p>
      <p>
        এটি কোনো সরকারি অ্যাপ নয়। রেট গেজেট থেকে নিজে যাচাই করে নিন। মানচিত্র ©
        OpenStreetMap contributors।
      </p>
      <p>MIT লাইসেন্সের অধীনে ওপেন সোর্স।</p>
    </footer>
  );
}
