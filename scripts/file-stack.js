document.querySelectorAll(".file-stack").forEach((stack) => {
  const button = document.querySelector('[aria-controls="' + stack.id + '"]');
  if (!button) return;

  const setSpread = (spread) => {
    stack.classList.toggle("is-spread", spread);
    button.setAttribute("aria-expanded", String(spread));
    button.textContent = spread ? "Stack the files ↑" : "Spread the files →";
  };

  button.addEventListener("click", () => {
    setSpread(!stack.classList.contains("is-spread"));
  });

  let startX = null;
  const isOpen = () => stack.classList.contains("is-spread");

  // Touch events make the stack swipe work on phones and tablets.
  stack.addEventListener("touchstart", (event) => {
    if (isOpen() || !event.touches.length) return;
    startX = event.touches[0].clientX;
  }, { passive: true });

  stack.addEventListener("touchend", (event) => {
    if (isOpen() || startX === null || !event.changedTouches.length) return;
    const distance = event.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 32) setSpread(true);
    startX = null;
  }, { passive: true });

  stack.addEventListener("touchcancel", () => {
    startX = null;
  }, { passive: true });

  // Pointer support also covers touch-enabled browsers using Pointer Events.
  stack.addEventListener("pointerdown", (event) => {
    if (isOpen() || event.pointerType === "mouse") return;
    startX = event.clientX;
  });

  stack.addEventListener("pointerup", (event) => {
    if (isOpen() || event.pointerType === "mouse" || startX === null) return;
    if (Math.abs(event.clientX - startX) > 32) setSpread(true);
    startX = null;
  });

  stack.addEventListener("pointercancel", () => {
    startX = null;
  });
});