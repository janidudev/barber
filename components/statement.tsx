const lines = ["Sharp lines.", "Clean fades.", "Your style.", "Every detail."];

export function Statement() {
  return (
    <section className="statement" aria-label="What JS_TRIMS focuses on">
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </section>
  );
}
