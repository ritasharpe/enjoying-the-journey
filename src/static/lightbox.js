// A tiny lightbox: click a photo to see it large; arrow keys or buttons to move between
// the photos in the same post; Escape or a click on the dark background to close.
(function () {
  const box = document.getElementById("lightbox");
  if (!box) return;
  const img = box.querySelector("img");
  const cap = box.querySelector("figcaption");
  const links = Array.from(document.querySelectorAll("a.lightbox"));
  if (!links.length) return;
  let current = -1;

  function show(i) {
    current = (i + links.length) % links.length;
    const a = links[current];
    img.src = a.getAttribute("href");
    img.alt = a.querySelector("img")?.alt || "";
    cap.textContent = a.dataset.caption || "";
    box.hidden = false;
    document.body.classList.add("lb-open");
    box.querySelector(".lb-close").focus();
  }
  function close() {
    box.hidden = true;
    document.body.classList.remove("lb-open");
    if (current >= 0) links[current].focus();
  }

  links.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); show(i); }));
  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", () => show(current - 1));
  box.querySelector(".lb-next").addEventListener("click", () => show(current + 1));
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });
  if (links.length < 2) { box.querySelector(".lb-prev").hidden = true; box.querySelector(".lb-next").hidden = true; }
})();
