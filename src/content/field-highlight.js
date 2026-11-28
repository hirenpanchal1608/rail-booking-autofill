class FieldHighlight {
  static CLASS_NAME = 'irctc-autofill-filled';
  static ANIMATION_NAME = 'irctc-autofill-filled-glow';

  static show(element) {
    if (!element) {
      return;
    }
    element.classList.remove(FieldHighlight.CLASS_NAME);
    void element.offsetWidth;
    element.classList.add(FieldHighlight.CLASS_NAME);
    const onEnd = event => {
      if (event.animationName === FieldHighlight.ANIMATION_NAME) {
        element.classList.remove(FieldHighlight.CLASS_NAME);
        element.removeEventListener('animationend', onEnd);
      }
    };
    element.addEventListener('animationend', onEnd);
  }
}
