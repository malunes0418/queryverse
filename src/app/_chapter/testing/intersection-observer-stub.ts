/**
 * jsdom (the Vitest test environment) doesn't implement IntersectionObserver,
 * which `ChapterNav`'s scroll-spy effect relies on. Route tests that render a
 * page containing `<ChapterNav>` should call this before rendering.
 */

class IntersectionObserverStub {
  root: Element | null = null;
  rootMargin = "";
  thresholds: readonly number[] = [];

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

export function installIntersectionObserverStub(): void {
  Object.defineProperty(globalThis, "IntersectionObserver", {
    writable: true,
    configurable: true,
    value: IntersectionObserverStub,
  });
}
