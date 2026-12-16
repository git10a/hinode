'use client';

import { useEffect, useState } from 'react';

export default function useClock(initialTime) {
    const [time, setTime] = useState(initialTime);
    useEffect(() => {
        const tick = () => setTime(Date.now());
        tick();
        const timer = setInterval(tick, 30000);
        document.addEventListener('visibilitychange', tick);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', tick);
        };
    }, []);
    return time;
}
