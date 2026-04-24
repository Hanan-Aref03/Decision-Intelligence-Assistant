export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden -z-10 pointer-events-none">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />

      {/* Animated blobs */}
      <div
        className="blob w-96 h-96 bg-primary-600/20 top-0 -left-48 animate-float"
      />
      <div
        className="blob w-80 h-80 bg-accent-purple/15 top-40 -right-32 animate-float-delayed"
      />
      <div
        className="blob w-72 h-72 bg-accent-cyan/15 bottom-20 left-1/4 animate-float"
        style={{ animationDelay: "1s" }}
      />
      <div
        className="blob w-64 h-64 bg-accent-pink/10 bottom-0 right-1/4 animate-float-delayed"
      />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Radial glow center */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, rgba(51,120,255,0.15) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}

