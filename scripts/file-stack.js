document.querySelectorAll(".file-stack").forEach((stack) => {
  const button = document.querySelector('[aria-controls="' + stack.id + '"]');
  const track = stack.querySelector(".file-stack-track");
  if (!button || !track) return;

  const isOpen = () => stack.classList.contains("is-spread");
  const originals = () => [...track.querySelectorAll(".file-card:not(.is-clone)")];
  let carouselReady = false;
  let startX = null;
  let resetTimer = null;

  const cardStep = () => {
    const card = originals()[0];
    if (!card) return 0;
    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap) || 0;
    return card.getBoundingClientRect().width + gap;
  };

  const prepareCarousel = () => {
    if (carouselReady) return;
    const cards = originals();
    if (cards.length < 2) return;
    const before = cards[cards.length - 1].cloneNode(true);
    const after = cards[0].cloneNode(true);
    [before, after].forEach((clone) => {
      clone.classList.add("is-clone");
      clone.setAttribute("aria-hidden", "true");
    });
    track.prepend(before);
    track.append(after);
    carouselReady = true;
  };

  const setSpread = (spread) => {
    stack.classList.toggle("is-spread", spread);
    button.setAttribute("aria-expanded", String(spread));
    button.textContent = spread ? "Stack the files ↑" : "Spread the files →";
    if (spread) {
      prepareCarousel();
      requestAnimationFrame(() => { stack.scrollLeft = cardStep(); });
    } else {
      stack.scrollLeft = 0;
    }
  };

  button.addEventListener("click", () => setSpread(!isOpen()));

  // Loop seamlessly between the last and first project.
  stack.addEventListener("scroll", () => {
    if (!isOpen() || !carouselReady) return;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      const step = cardStep();
      const count = originals().length;
      if (!step || !count) return;
      if (stack.scrollLeft < step * 0.5) {
        stack.scrollLeft = step * count;
      } else if (stack.scrollLeft > step * (count + 0.5)) {
        stack.scrollLeft = step;
      }
    }, 90);
  }, { passive: true });

  stack.addEventListener("keydown", (event) => {
    if (!isOpen() || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    stack.scrollBy({ left: (event.key === "ArrowRight" ? 1 : -1) * cardStep(), behavior: "smooth" });
  });

  // Touch swipe for phones and tablets.
  stack.addEventListener("touchstart", (event) => {
    if (!isOpen() && event.touches.length) startX = event.touches[0].clientX;
  }, { passive: true });
  stack.addEventListener("touchend", (event) => {
    if (isOpen() || startX === null || !event.changedTouches.length) return;
    if (Math.abs(event.changedTouches[0].clientX - startX) > 32) setSpread(true);
    startX = null;
  }, { passive: true });
  stack.addEventListener("touchcancel", () => { startX = null; }, { passive: true });

  // Mouse drag and pointer swipe.
  stack.addEventListener("pointerdown", (event) => {
    if (isOpen() || (event.pointerType === "mouse" && event.button !== 0)) return;
    startX = event.clientX;
    try { stack.setPointerCapture(event.pointerId); } catch {}
  });
  stack.addEventListener("pointerup", (event) => {
    if (isOpen() || startX === null) return;
    if (Math.abs(event.clientX - startX) > 32) setSpread(true);
    startX = null;
  });
  stack.addEventListener("pointercancel", () => { startX = null; });

  // Trackpad swipes fan open the stack and scroll it once open.
  stack.addEventListener("wheel", (event) => {
    if (!isOpen() && Math.abs(event.deltaX) > 16) {
      event.preventDefault();
      setSpread(true);
    }
  }, { passive: false });
});