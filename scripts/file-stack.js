document.querySelectorAll(".file-stack").forEach((stack) => {
  const button = document.querySelector('[aria-controls="' + stack.id + '"]');
  if (!button) return;

  const setSpread = (spread) => {
    stack.classList.toggle("is-spread", spread);
    button.setAttribute("aria-expanded", String(spread));
    button.textContent = spread ? "Stack the files ↑" : "Spread the files →";
  };
  const isOpen = () => stack.classList.contains("is-spread");

  button.addEventListener("click", () => setSpread(!isOpen()));

  // Touch swipe for phones and tablets.
  let startX = null;
  stack.addEventListener("touchstart", (event) => {
    if (!isOpen() && event.touches.length) startX = event.touches[0].clientX;
  }, { passive: true });
  stack.addEventListener("touchend", (event) => {
    if (isOpen() || startX === null || !event.changedTouches.length) return;
    if (Math.abs(event.changedTouches[0].clientX - startX) > 32) setSpread(true);
    startX = null;
  }, { passive: true });
  stack.addEventListener("touchcancel", () => { startX = null; }, { passive: true });

  // Click and drag with a mouse or pointer.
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

  // A horizontal trackpad swipe fans open the stack; after opening, it scrolls the row.
  stack.addEventListener("wheel", (event) => {
    if (!isOpen() && Math.abs(event.deltaX) > 16) {
      event.preventDefault();
      setSpread(true);
    }
  }, { passive: false });
});