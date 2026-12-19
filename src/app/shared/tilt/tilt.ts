import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/**
 * 3D tilt: the element leans towards the mouse pointer, as if it were a real card.
 *
 * The directive only writes two CSS variables on the element, --tilt-x and --tilt-y
 * (from -1 on the left/top to 1 on the right/bottom). Each component's CSS turns them into
 * rotateX / rotateY, so every place decides how strong its effect is.
 *
 * It does nothing on touch screens (no pointer to follow) and for people who asked their
 * system to reduce motion: the element then simply stays flat.
 */
@Directive({
  selector: '[appTilt]',
  host: { class: 'tilt' },
})
export class Tilt {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // Runs once the element is on the screen, in the browser only.
    afterNextRender(() => this.start());
  }

  private start(): void {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      return;
    }

    let box: DOMRect | null = null;
    let frame = 0;

    // The size is read when the pointer enters, while the element is still flat.
    const enter = () => (box = this.host.getBoundingClientRect());

    const move = (event: PointerEvent) => {
      const rect = box ?? this.host.getBoundingClientRect();
      cancelAnimationFrame(frame);
      // At most one update per screen frame, so the page stays smooth.
      frame = requestAnimationFrame(() => {
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        this.set(clamp(x), clamp(y));
      });
    };

    const leave = () => {
      cancelAnimationFrame(frame);
      box = null;
      this.set(0, 0);
    };

    // Plain listeners: moving the mouse never triggers Angular's change detection.
    this.host.addEventListener('pointerenter', enter);
    this.host.addEventListener('pointermove', move);
    this.host.addEventListener('pointerleave', leave);
    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(frame);
      this.host.removeEventListener('pointerenter', enter);
      this.host.removeEventListener('pointermove', move);
      this.host.removeEventListener('pointerleave', leave);
    });
  }

  private set(x: number, y: number): void {
    this.host.style.setProperty('--tilt-x', x.toFixed(3));
    this.host.style.setProperty('--tilt-y', y.toFixed(3));
  }
}

/** Keeps a value between -1 and 1. */
function clamp(value: number): number {
  return Math.max(-1, Math.min(1, value));
}
