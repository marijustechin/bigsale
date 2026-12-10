// Docker Compose healthcheck: patikrina HTTP statusą ir, jei nurodyta, lauką.
const [url, field] = process.argv.slice(2);

if (!url) {
  console.error('Naudojimas: node scripts/docker-healthcheck.mjs <url> [field]');
  process.exit(1);
}

try {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) {
    process.exit(1);
  }

  if (field) {
    const body = await response.json();
    process.exit(body[field] === 'ok' ? 0 : 1);
  }

  process.exit(0);
} catch {
  process.exit(1);
}
