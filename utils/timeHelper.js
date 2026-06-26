/**
 * Parse time string to milliseconds
 * Supports: 30s, 5m, 1h, 1h30m, 1h30m45s
 */
export function parseTime(timeStr) {
  const trimmed = timeStr.trim().toLowerCase();
  
  const regex = /(\d+)\s*(h|m|s|hour|hours|minute|minutes|second|seconds)?/gi;
  let totalMs = 0;
  let match;
  let hasValidMatch = false;

  while ((match = regex.exec(trimmed)) !== null) {
    const value = parseInt(match[1], 10);
    const unit = match[2] ? match[2].toLowerCase() : 's';

    hasValidMatch = true;

    if (unit.startsWith('h')) {
      totalMs += value * 60 * 60 * 1000;
    } else if (unit.startsWith('m')) {
      totalMs += value * 60 * 1000;
    } else if (unit.startsWith('s')) {
      totalMs += value * 1000;
    }
  }

  if (!hasValidMatch) {
    throw new Error('Định dạng thời gian không hợp lệ. Ví dụ: 30m, 1h30m, 45s');
  }

  return totalMs;
}

/**
 * Format milliseconds to readable time string
 * Returns: "1h 30m 45s" or "30m 45s" or "45s"
 */
export function formatTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts = [];
  
  if (hours > 0) {
    parts.push(`${hours}h`);
  }
  if (minutes > 0) {
    parts.push(`${minutes}m`);
  }
  if (seconds > 0 || parts.length === 0) {
    parts.push(`${seconds}s`);
  }

  return parts.join(' ');
}

/**
 * Get a formatted countdown display
 * Returns: "00:30:45"
 */
export function getFormattedCountdown(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
