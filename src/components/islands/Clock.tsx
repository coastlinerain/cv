import { useEffect, useState } from 'react';

function formatLocalTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Local 24h clock for the screen bar. Server render is a fixed-width
 * placeholder so hydration cannot shift the layout; with JS disabled the bar
 * still reads correctly.
 */
export default function Clock() {
  const [time, setTime] = useState('--:--');

  useEffect(() => {
    const tick = () => setTime(formatLocalTime(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time className="clock" aria-label="Local time" dateTime={time}>
      {time}
    </time>
  );
}
