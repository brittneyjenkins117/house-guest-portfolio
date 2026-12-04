import { useLayoutEffect, type RefObject } from 'react';

/** Start portrait browsing at the same centered apartment view as the invitation. */
export function useRoomViewport(stageRef: RefObject<HTMLDivElement | null>, browsing: boolean) {
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const center = () => {
      const portrait = window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
      stage.scrollLeft = browsing && portrait ? Math.max(0, (stage.scrollWidth - stage.clientWidth) / 2) : 0;
    };
    center();
    const observer = new ResizeObserver(center);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [stageRef, browsing]);
}
