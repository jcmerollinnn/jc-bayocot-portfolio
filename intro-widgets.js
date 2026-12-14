(() => {
  const picker = document.querySelector(".intro-widget-picker");
  const buttons = [...picker.querySelectorAll("button")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const option of buttons) {
        const selected = option === button;
        option.setAttribute("aria-pressed", String(selected));
        document.getElementById(option.dataset.intro).hidden = !selected;
      }
    });
  }
  picker.hidden = false;

  const clock = document.getElementById("manila-clock");
  const time = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit"
  });
  function updateClock() {
    const now = new Date();
    clock.textContent = time.format(now);
    clock.dateTime = now.toISOString();
  }
  updateClock();
  setInterval(updateClock, 15000);
})();
