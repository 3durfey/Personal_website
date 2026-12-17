export const username = '3durfey';
const api = `https://api.github.com/users/${username}`;

async function get(path, signal) {
  const response = await fetch(`${api}/${path}`, { signal });
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  return response.json();
}

export async function loadProjects(signal) {
  const repos = await get('repos?type=owner&sort=pushed&direction=desc&per_page=10', signal);
  return repos.map(repo => ({
    id: `repo-${repo.id}`,
    title: repo.name,
    url: repo.html_url,
    description: repo.description?.trim(),
    pushed: repo.pushed_at,
    tags: [repo.language, ...(repo.topics ?? [])].filter(Boolean),
  }));
}

export async function loadPushes(signal) {
  const events = [];
  // GitHub exposes at most 300 recent public events, including non-push events.
  for (let page = 1; page <= 3; page++) {
    const batch = await get(`events/public?per_page=100&page=${page}`, signal);
    events.push(...batch);
    if (batch.length < 100) break;
  }
  return pushDays(events);
}

export function pushDays(events, today = new Date()) {
  const counts = new Map();
  for (const event of events) {
    if (event.type !== 'PushEvent') continue;
    const date = event.created_at.slice(0, 10);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return Array.from({ length: 30 }, (_, index) => {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - 29 + index);
    const date = day.toISOString().slice(0, 10);
    return { date, weekday: day.getUTCDay(), count: counts.get(date) ?? 0 };
  });
}
