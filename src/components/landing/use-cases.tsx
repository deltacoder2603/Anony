const USE_CASES = [
  {
    title: "Students",
    description: "Ask academic questions without exposing personal educational information.",
  },
  {
    title: "Developers",
    description: "Share technical problems without unnecessarily exposing company or personal details.",
  },
  {
    title: "Professionals",
    description: "Discuss workplace situations with less identifying context.",
  },
  {
    title: "Personal Conversations",
    description: "Get help with sensitive situations while reducing direct identifiers.",
  },
  {
    title: "Founders",
    description: "Discuss startup ideas without revealing unnecessary personal or organizational details.",
  },
];

export function UseCases() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Use cases
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
          Keep the question. Reduce the identity around it.
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {USE_CASES.map((item) => (
          <article key={item.title} className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-sm font-medium">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
