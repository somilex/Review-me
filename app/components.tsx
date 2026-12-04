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
    <a href="/" className="logo"><span className="logo-mark">★</span>Review Mi</a>
  );
}

export function GoogleButton() {
  return (
    <>
      <a className="btn ghost google" href="/auth/google" style={{ width: "100%" }}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.7 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
          <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-10l-7.8 6C6.6 42.6 14.6 48 24 48z" />
        </svg>
        Continue with Google
      </a>
      <div className="or"><span>or</span></div>
    </>
  );
}
