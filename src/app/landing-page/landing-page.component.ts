import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { ScrollAnimationService } from '../core/services/scroll-animation.service';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss']
})
export class LandingPageComponent implements AfterViewInit, OnDestroy {
  constructor(private scrollAnimation: ScrollAnimationService) {}

  ngAfterViewInit(): void {
    this.scrollAnimation.initScrollEffects();
    // Allow child views to render and attach observer
    setTimeout(() => {
      this.scrollAnimation.initObserver();
    }, 150);
  }

  ngOnDestroy(): void {
    this.scrollAnimation.destroy();
  }
}

