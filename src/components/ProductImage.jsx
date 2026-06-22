const COLORS = [
  '#7c3aed', '#2563eb', '#059669', '#d97706',
  '#dc2626', '#0891b2', '#4f46e5', '#db2777',
  '#65a30d', '#0d9488', '#9333ea', '#ea580c',
];

function getInitials(name) {
  return name.split(' ').map(w => w[0]).filter(Boolean).join('').slice(0, 2).toUpperCase();
}

function hashColor(name) {
  const code = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return COLORS[code % COLORS.length];
}

function toBase64(svg) {
  const bytes = new TextEncoder().encode(svg);
  const bin = String.fromCharCode(...bytes);
  return btoa(bin);
}

function generateSrc(name, size) {
  const initials = getInitials(name);
  const bg = hashColor(name);
  const r = size * 0.15;
  const fs = size * 0.38;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" rx="${r}" fill="${bg}"/>
    <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" fill="white" font-size="${fs}" font-family="sans-serif" font-weight="bold">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;base64,${toBase64(svg)}`;
}

export default function ProductImage({ name, size = 56, className = '' }) {
  return (
    <img
      src={generateSrc(name, size)}
      alt={name}
      width={size}
      height={size}
      className={`rounded-xl flex-shrink-0 ${className}`}
      loading="lazy"
    />
  );
}
