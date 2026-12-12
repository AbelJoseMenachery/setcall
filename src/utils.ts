import type { CastMember, Scene, Shoot } from './types';

export const STORAGE_KEY = 'setcall-shoot-v1';

export function createEmptyShoot(): Shoot {
  return {
    productionName: '',
    date: '',
    location: '',
    generalCallTime: '',
    scenes: [],
    cast: [],
  };
}

/** Generate a stable identifier for a scene or cast row. */
export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTime(value: unknown): value is string {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function normalizeScene(value: unknown): Scene | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.sceneNumber !== 'string' ||
    typeof value.description !== 'string' ||
    !isTime(value.time)
  ) {
    return null;
  }

  return {
    id: typeof value.id === 'string' && value.id ? value.id : createId(),
    sceneNumber: value.sceneNumber,
    description: value.description,
    time: value.time,
  };
}

function normalizeCastMember(value: unknown): CastMember | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.name !== 'string' ||
    typeof value.character !== 'string' ||
    !isTime(value.callTime)
  ) {
    return null;
  }

  return {
    id: typeof value.id === 'string' && value.id ? value.id : createId(),
    name: value.name,
    character: value.character,
    callTime: value.callTime,
  };
}

/**
 * Read and validate the saved draft. Invalid individual rows are discarded
 * rather than allowing malformed browser data to break the whole interface.
 */
export function loadShoot(): Shoot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyShoot();

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return createEmptyShoot();

    return {
      productionName: typeof parsed.productionName === 'string' ? parsed.productionName : '',
      date: isValidDate(parsed.date) ? parsed.date : '',
      location: typeof parsed.location === 'string' ? parsed.location : '',
      generalCallTime: isTime(parsed.generalCallTime) ? parsed.generalCallTime : '',
      scenes: Array.isArray(parsed.scenes)
        ? parsed.scenes.map(normalizeScene).filter((scene): scene is Scene => scene !== null)
        : [],
      cast: Array.isArray(parsed.cast)
        ? parsed.cast.map(normalizeCastMember).filter((person): person is CastMember => person !== null)
        : [],
    };
  } catch {
    // Storage may be disabled, inaccessible, or contain invalid JSON.
    return createEmptyShoot();
  }
}

/** Persist the complete shoot as one JSON value in this browser. */
export function saveShoot(shoot: Shoot): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shoot));
}

function timeToMinutes(time: string): number {
  if (!isTime(time)) return Number.POSITIVE_INFINITY;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Return a chronologically sorted copy; the original state array is untouched. */
export function sortScenes(scenes: Scene[]): Scene[] {
  return scenes
    .map((scene, index) => ({ scene, index }))
    .sort((a, b) => timeToMinutes(a.scene.time) - timeToMinutes(b.scene.time) || a.index - b.index)
    .map(({ scene }) => scene);
}

/** Cast arrival times are sorted independently from scheduled scene times. */
export function sortCast(cast: CastMember[]): CastMember[] {
  return cast
    .map((person, index) => ({ person, index }))
    .sort((a, b) => timeToMinutes(a.person.callTime) - timeToMinutes(b.person.callTime) || a.index - b.index)
    .map(({ person }) => person);
}

export function formatTime(time: string): string {
  if (!isTime(time)) return '—';
  const [hourString, minuteString] = time.split(':');
  const hour = Number(hourString);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minuteString} ${suffix}`;
}

export function formatDate(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Date to be confirmed';
  const [year, month, day] = date.split('-').map(Number);
  const localDate = new Date(year, month - 1, day);

  // Reject impossible calendar dates such as 2026-02-31.
  if (
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day
  ) {
    return 'Date to be confirmed';
  }

  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(localDate);
}

export function missingShootDetails(shoot: Shoot): string[] {
  const missing: string[] = [];
  if (!isValidDate(shoot.date)) missing.push('shoot date');
  if (!shoot.location.trim()) missing.push('location');
  if (!isTime(shoot.generalCallTime)) missing.push('general call time');
  return missing;
}
