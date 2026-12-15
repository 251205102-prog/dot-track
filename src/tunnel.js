const TrackVeil = (() => {
  "use strict";

  function create(element, { reduced, mode, now }) {
    const duration = reduced ? 0 :
      mode === "dark" ? 350 :
      mode === "tunnel" ? 1200 : 0;

    let triggered = false;
    let visible = false;
    let deadline = 0;

    function begin() {
      if (triggered) return;
      triggered = true;
      if (!duration) return;

      deadline = now() + duration;
      element.classList.toggle("full-dark", mode === "dark");
      element.classList.add("active");
      visible = true;
    }

    function clear() {
      triggered = true;
      visible = false;
      deadline = 0;
      element.classList.remove("active", "full-dark");
    }

    function obscured(frameTime) {
      if (!visible) return false;
      if (frameTime < deadline) return true;
      clear();
      return false;
    }

    return Object.freeze({ begin, obscured, clear });
  }

  return Object.freeze({ create });
})();
