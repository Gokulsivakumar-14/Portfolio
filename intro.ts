(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function createCharSpans(text: string): HTMLSpanElement[] {
    const spans: HTMLSpanElement[] = [];
    for (const ch of text) {
      const span = document.createElement('span');
      span.className = 'intro-char';
      span.textContent = ch;
      spans.push(span);
    }
    return spans;
  }

  function finishIntro(overlay: HTMLElement | null, brandText: HTMLElement | null): void {
    document.documentElement.classList.remove('intro-active');
    document.body.style.overflow = '';
    if (brandText) {
      brandText.style.opacity = '';
    }
    if (overlay && overlay.parentNode) {
      overlay.remove();
    }
  }

  async function runIntroSequence(): Promise<void> {
    const overlay = document.getElementById('intro-overlay');
    const backdrop = document.getElementById('intro-backdrop');
    const dot = document.getElementById('intro-dot');
    const line = document.getElementById('intro-line');
    const title = document.getElementById('intro-title');
    const leftWord = document.getElementById('intro-word-left');
    const rightWord = document.getElementById('intro-word-right');
    const brandText = document.querySelector<HTMLElement>('.brand__text');

    if (!overlay || !backdrop || !dot || !line || !title || !leftWord || !rightWord || reducedMotion) {
      finishIntro(overlay, brandText);
      return;
    }

    let aborted = false;
    let safetyTimer = 0;

    const abortAndShowSite = (): void => {
      if (aborted) return;
      aborted = true;
      window.clearTimeout(safetyTimer);
      finishIntro(overlay, brandText);
    };

    // Safety guard so the portfolio can never remain locked
    safetyTimer = window.setTimeout(abortAndShowSite, 8500);

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        abortAndShowSite();
      }
    };
    document.addEventListener('keydown', onKeyDown, { once: true });

    // Populate individual metallic letter spans for "GOKUL’S" and "PORTFOLIO"
    leftWord.textContent = '';
    rightWord.textContent = '';
    const leftChars = createCharSpans('GOKUL\u2019S');
    const rightChars = createCharSpans('PORTFOLIO');
    leftChars.forEach((span) => leftWord.appendChild(span));
    rightChars.forEach((span) => rightWord.appendChild(span));

    // Ensure Web Fonts are ready (with quick timeout cap) so FLIP measurement is accurate
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => window.setTimeout(resolve, 450)),
      ]);
    }
    if (aborted) return;

    // -----------------------------------------------------------------------
    // 1. White moon-like dot drops from top to middle, bounces up, and stops
    // -----------------------------------------------------------------------
    const dotAnim = dot.animate(
      [
        { offset: 0, opacity: 0, transform: 'translate3d(0, -58vh, 0) scale(0.85)' },
        { offset: 0.14, opacity: 1, transform: 'translate3d(0, -34vh, 0) scale(0.95)' },
        { offset: 0.56, opacity: 1, transform: 'translate3d(0, 52px, 0) scale(1.08, 0.9)' },
        { offset: 0.76, opacity: 1, transform: 'translate3d(0, 12px, 0) scale(0.95, 1.06)' },
        { offset: 0.9, opacity: 1, transform: 'translate3d(0, 46px, 0) scale(1.02, 0.98)' },
        { offset: 1, opacity: 1, transform: 'translate3d(0, 42px, 0) scale(1)' },
      ],
      {
        duration: 840,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );
    await dotAnim.finished;
    if (aborted) return;

    // -----------------------------------------------------------------------
    // 2. Vertical line box drops the same way above the dot (Reference Image 1)
    // -----------------------------------------------------------------------
    const lineDropAnim = line.animate(
      [
        { offset: 0, opacity: 0, transform: 'translate3d(0, -64vh, 0) scaleY(1.08)' },
        { offset: 0.14, opacity: 1, transform: 'translate3d(0, -36vh, 0) scaleY(1.04)' },
        { offset: 0.56, opacity: 1, transform: 'translate3d(0, -14px, 0) scale(1.06, 0.94)' },
        { offset: 0.76, opacity: 1, transform: 'translate3d(0, -52px, 0) scale(0.97, 1.03)' },
        { offset: 0.9, opacity: 1, transform: 'translate3d(0, -21px, 0) scale(1.01, 0.99)' },
        { offset: 1, opacity: 1, transform: 'translate3d(0, -24px, 0) scale(1)' },
      ],
      {
        duration: 800,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );
    await lineDropAnim.finished;
    if (aborted) return;

    // Brief beat on the "!" mark from Reference Image 1
    await new Promise<void>((resolve) => window.setTimeout(resolve, 180));
    if (aborted) return;

    // Measure word spans to align line sweep cleanly across left and right halves
    const titleRect = title.getBoundingClientRect();
    const leftRect = leftWord.getBoundingClientRect();
    const rightRect = rightWord.getBoundingClientRect();
    const centerX = titleRect.left + titleRect.width * 0.5;
    const splitOffsetX = leftRect.right + (rightRect.left - leftRect.right) * 0.5 - centerX;
    const leftReachX = leftRect.left - centerX - 18;
    const rightReachX = rightRect.right - centerX + 18;

    // Softly dissolve dot as the line begins falling left to form words
    dot.animate(
      [
        { opacity: 1, transform: 'translate3d(0, 42px, 0) scale(1)' },
        { opacity: 0, transform: 'translate3d(0, 42px, 0) scale(0.2)' },
      ],
      { duration: 260, easing: 'ease-out', fill: 'forwards' }
    );

    // -----------------------------------------------------------------------
    // 3. Line falls to the LEFT side and words of "GOKUL'S" form
    // -----------------------------------------------------------------------
    const leftSweepDuration = 660;
    const lineLeftAnim = line.animate(
      [
        { offset: 0, opacity: 1, transform: 'translate3d(0, -24px, 0) rotate(0deg) scaleY(1)' },
        { offset: 0.32, opacity: 1, transform: `translate3d(${(leftReachX * 0.36).toFixed(1)}px, 6px, 0) rotate(-78deg) scaleY(0.95)` },
        { offset: 0.78, opacity: 1, transform: `translate3d(${leftReachX.toFixed(1)}px, 12px, 0) rotate(-90deg) scaleY(0.9)` },
        { offset: 1, opacity: 1, transform: `translate3d(${splitOffsetX.toFixed(1)}px, -4px, 0) rotate(0deg) scaleY(1)` },
      ],
      {
        duration: leftSweepDuration,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    // Reveal "GOKUL’S" from S -> G in the wake of the line falling left
    const leftRevealAnims: Animation[] = [];
    for (let idx = leftChars.length - 1; idx >= 0; idx -= 1) {
      const order = leftChars.length - 1 - idx;
      const delay = 80 + order * 54;
      leftRevealAnims.push(
        leftChars[idx].animate(
          [
            { opacity: 0, transform: 'translate3d(16px, 0, 0) scale(0.86)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          {
            duration: 260,
            delay,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards',
          }
        )
      );
    }

    await Promise.all([lineLeftAnim.finished, ...leftRevealAnims.map((a) => a.finished)]);
    if (aborted) return;

    // -----------------------------------------------------------------------
    // 4. Line falls to the RIGHT side and words of "PORTFOLIO" form
    // -----------------------------------------------------------------------
    const rightSweepDuration = 740;
    const lineRightAnim = line.animate(
      [
        { offset: 0, opacity: 1, transform: `translate3d(${splitOffsetX.toFixed(1)}px, -4px, 0) rotate(0deg) scaleY(1)` },
        { offset: 0.32, opacity: 1, transform: `translate3d(${(rightReachX * 0.36).toFixed(1)}px, 6px, 0) rotate(78deg) scaleY(0.95)` },
        { offset: 0.82, opacity: 1, transform: `translate3d(${rightReachX.toFixed(1)}px, 12px, 0) rotate(90deg) scaleY(0.9)` },
        { offset: 1, opacity: 0, transform: `translate3d(${(rightReachX + 16).toFixed(1)}px, 12px, 0) rotate(90deg) scale(0.4)` },
      ],
      {
        duration: rightSweepDuration,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    // Reveal "PORTFOLIO" from P -> O as the line sweeps right
    const rightRevealAnims: Animation[] = [];
    rightChars.forEach((charEl, idx) => {
      const delay = 70 + idx * 52;
      rightRevealAnims.push(
        charEl.animate(
          [
            { opacity: 0, transform: 'translate3d(-16px, 0, 0) scale(0.86)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          {
            duration: 260,
            delay,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards',
          }
        )
      );
    });

    await Promise.all([lineRightAnim.finished, ...rightRevealAnims.map((a) => a.finished)]);
    if (aborted) return;

    // Brief pause on full centered "GOKUL'S PORTFOLIO" (Reference Image 2)
    await new Promise<void>((resolve) => window.setTimeout(resolve, 140));
    if (aborted) return;

    // -----------------------------------------------------------------------
    // 5. Single 360-degree rotation per letter sequentially from G to O
    // -----------------------------------------------------------------------
    const allChars = [...leftChars, ...rightChars];
    const spinAnims: Animation[] = allChars.map((charEl, idx) =>
      charEl.animate(
        [
          { offset: 0, opacity: 1, transform: 'perspective(700px) rotateY(0deg) scale(1)' },
          { offset: 0.5, opacity: 1, transform: 'perspective(700px) rotateY(180deg) scale(1.12)' },
          { offset: 1, opacity: 1, transform: 'perspective(700px) rotateY(360deg) scale(1)' },
        ],
        {
          duration: 440,
          delay: idx * 38,
          easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
          fill: 'forwards',
        }
      )
    );

    await Promise.all(spinAnims.map((a) => a.finished));
    if (aborted) return;

    // -----------------------------------------------------------------------
    // 6. Full word zooms and moves to the top-left header "GOKUL'S PORTFOLIO"
    // -----------------------------------------------------------------------
    if (brandText) {
      brandText.style.opacity = '0';
    }

    const startRect = title.getBoundingClientRect();
    const targetRect = brandText ? brandText.getBoundingClientRect() : null;

    if (targetRect && targetRect.width > 0 && startRect.width > 0) {
      const startCx = startRect.left + startRect.width * 0.5;
      const startCy = startRect.top + startRect.height * 0.5;
      const targetCx = targetRect.left + targetRect.width * 0.5;
      const targetCy = targetRect.top + targetRect.height * 0.5;

      const dx = targetCx - startCx;
      const dy = targetCy - startCy;
      const scale = targetRect.width / startRect.width;

      // Start hero reveal right as the dark backdrop dissolves
      document.documentElement.classList.remove('intro-active');

      const flyAnim = title.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1)' },
          { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(4)})` },
        ],
        {
          duration: 840,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        }
      );

      const handoffTitleAnim = title.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        {
          duration: 180,
          delay: 680,
          easing: 'ease-out',
          fill: 'forwards',
        }
      );

      const handoffBrandAnim = brandText
        ? brandText.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 180,
            delay: 680,
            easing: 'ease-out',
            fill: 'forwards',
          })
        : null;

      const fadeBackdropAnim = backdrop.animate(
        [
          { opacity: 1 },
          { opacity: 0 },
        ],
        {
          duration: 780,
          delay: 60,
          easing: 'ease-out',
          fill: 'forwards',
        }
      );

      await Promise.all([
        flyAnim.finished,
        handoffTitleAnim.finished,
        fadeBackdropAnim.finished,
        ...(handoffBrandAnim ? [handoffBrandAnim.finished] : []),
      ]);
      if (handoffBrandAnim) {
        handoffBrandAnim.cancel();
      }
    }

    window.clearTimeout(safetyTimer);
    document.removeEventListener('keydown', onKeyDown);
    finishIntro(overlay, brandText);
  }

  document.addEventListener('DOMContentLoaded', () => {
    void runIntroSequence();
  });
})();
