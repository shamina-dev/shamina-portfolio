import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ScrollAnimationService {
  private observer: IntersectionObserver | null = null;
  private scrollProgressSubject = new BehaviorSubject<number>(0);
  public scrollProgress$: Observable<number> = this.scrollProgressSubject.asObservable();

  private isListening = false;
  private rafId: number | null = null;

  constructor(private ngZone: NgZone) {}

  /**
   * Initializes the scroll-driven continuous effects (Hero 3D tilt, progress bar, parallax)
   */
  public initScrollEffects(): void {
    if (typeof window === 'undefined' || this.isListening) return;
    this.isListening = true;

    this.ngZone.runOutsideAngular(() => {
      const onScroll = () => {
        if (this.rafId !== null) return;
        this.rafId = window.requestAnimationFrame(() => {
          this.updateScrollMetrics();
          this.rafId = null;
        });
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });

      // Run initial update
      this.updateScrollMetrics();
    });
  }

  private updateScrollMetrics(): void {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    // Hero section scroll progress (0 to 1 over the first 700px)
    const heroScrollProgress = Math.min(1, Math.max(0, scrollY / 650));

    // Update root CSS custom properties directly for ultra-smooth 60/120fps GPU animations
    const root = document.documentElement;
    root.style.setProperty('--scroll-progress', `${progress}%`);
    root.style.setProperty('--hero-scroll-progress', `${heroScrollProgress}`);
    root.style.setProperty('--scroll-y', `${scrollY}px`);

    // Emit for any component subscribed to progress
    if (Math.abs(this.scrollProgressSubject.value - progress) > 0.5) {
      this.ngZone.run(() => {
        this.scrollProgressSubject.next(progress);
      });
    }
  }

  /**
   * Initializes IntersectionObserver for elements with .scroll-reveal class
   */
  public initObserver(): void {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      // Fallback: reveal all immediately if IntersectionObserver not supported
      document.querySelectorAll('.scroll-reveal').forEach((el) => {
        el.classList.add('is-revealed');
      });
      return;
    }

    if (this.observer) {
      this.observer.disconnect();
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            // Unobserve once revealed for peak performance
            this.observer?.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    // Observe all scroll-reveal elements
    this.refreshObserver();
  }

  public refreshObserver(): void {
    if (!this.observer) return;
    const elements = document.querySelectorAll('.scroll-reveal:not(.is-revealed)');
    elements.forEach((el) => this.observer?.observe(el));
  }

  public destroy(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.isListening = false;
  }
}
