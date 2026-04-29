type Props = {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
};

export function Sparkline({ values, color = "var(--accent)", width = 84, height = 22 }: Props) {
  const max = Math.max(1, ...values);
  const n = values.length;
  const gap = 2;
  const w = (width - gap * (n - 1)) / n;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
      style={{ display: "block" }}
    >
      {values.map((v, i) => {
        const h = Math.max(2, (v / max) * height);
        const x = i * (w + gap);
        const y = height - h;
        const isLast = i === n - 1;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={w}
            height={h}
            rx={1.5}
            fill={v === 0 ? "var(--surface-3)" : isLast ? color : color}
            opacity={v === 0 ? 1 : isLast ? 1 : 0.55}
          />
        );
      })}
    </svg>
  );
}
