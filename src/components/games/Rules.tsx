import g from "./Games.module.css";
export function Rules({ text }: { text: string }) {
  return (
    <div className={g.rules}>
      {text
        .trim()
        .split(/\n\s*\n/)
        .map((block, i) => (
          <section key={i}>
            {block.split("\n").map((line, j) => (
              <p key={j}>
                {line
                  .split("**")
                  .map((part, k) =>
                    k % 2 ? <strong key={k}>{part}</strong> : part,
                  )}
              </p>
            ))}
          </section>
        ))}
    </div>
  );
}
