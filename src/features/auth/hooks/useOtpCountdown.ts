import { useEffect, useMemo, useState } from 'react';

export function useOtpCountdown(initialSeconds = 59) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const label = useMemo(() => {
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }, [seconds]);

  return {
    seconds,
    label,
    canResend: seconds === 0,
    restart: () => setSeconds(initialSeconds),
  };
}
