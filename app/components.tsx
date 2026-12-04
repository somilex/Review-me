export function Stars({ value, size = 18 }: { value: number; size?: number }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1));
        return (
          <span key={i} className="star">
            <span className="star-bg">★</span>
            <span className="star-fg" style={{ width: `${fill * 100}%` }}>★</span>
          </span>
        );
      })}
    </span>
  );
}

export function Distribution({ dist, count }: { dist: { star: number; n: number }[]; count: number }) {
  return (
    <div className="dist">
      {dist.map((d) => (
        <div className="dist-row" key={d.star}>
          <span>{d.star}★</span>
          <span className="dist-bar"><span style={{ width: count ? `${(d.n / count) * 100}%` : 0 }} /></span>
          <span className="num">{d.n}</span>
        </div>
      ))}
    </div>
  );
}

export function Logo() {
  return (
    <a href="/" className="logo"><span className="logo-mark">★</span>Review Me</a>
  );
}
