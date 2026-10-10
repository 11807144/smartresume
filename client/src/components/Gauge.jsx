export default function Gauge({ score }) {
  const len = Math.PI * 70;   // length of the half circle
  const color = score >= 70 ? '#16a34a' : score >= 40 ? '#d97706' : '#dc2626';
  return (
    <svg viewBox="0 0 200 115" width="260" role="img" aria-label={`Match score ${score}%`}>
      <path d="M30 100 A70 70 0 0 1 170 100" fill="none" stroke="#e5e7eb" strokeWidth="16" />
      <path d="M30 100 A70 70 0 0 1 170 100" fill="none" stroke={color} strokeWidth="16"
        strokeDasharray={len} strokeDashoffset={len - (score / 100) * len} />
      <text x="100" y="95" textAnchor="middle" fontSize="28">{score}%</text>
    </svg>
  );
}
