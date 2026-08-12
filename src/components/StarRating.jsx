export default function StarRating({ rating, size = "sm" }) {
  const r = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <span className={`stars stars-${size}`} aria-label={`${r} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`star ${i <= Math.round(r) ? "filled" : ""}`}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </span>
  );
}
