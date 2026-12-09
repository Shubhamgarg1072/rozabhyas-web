import { useEffect, useEffectEvent, useState } from "react";

// counts down from the server's startedAt, not from when the page loaded,
// so a refresh doesn't give extra time
export function useMockTimer(
  startedAt: string,
  durationSeconds: number,
  onExpire: () => void,
) {
  const deadline = Date.parse(startedAt) + durationSeconds * 1000;
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
  );
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        clearInterval(id);
        expire();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  return secondsLeft;
}
