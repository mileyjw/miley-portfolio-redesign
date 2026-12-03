document.querySelectorAll(".file-stack").forEach((stack) => {
  const button = document.querySelector('[aria-controls="' + stack.id + '"]');
  if (!button) return;
  const setSpread = (spread) => {
    stack.classList.toggle("is-spread", spread);
    button.setAttribute("aria-expanded", String(spread));
    button.textContent = spread ? "Stack the files ↑" : "Spread the files →";
  };
  button.addEventListener("click", () => setSpread(!stack.classList.contains("is-spread")));
  let startX = 0;
  stack.addEventListener("pointerdown", (event) => {
    if (stack.classList.contains("is-spread") || event.pointerType === "mouse") return;
    startX = event.clientX;
  });
  stack.addEventListener("pointerup", (event) => {
    if (stack.classList.contains("is-spread") || event.pointerType === "mouse") return;
    if (Math.abs(event.clientX - startX) > 42) setSpread(true);
  });
});