class ListReorder {
  static DRAGGING_CLASS = 'is-dragging';
  static KEY_MOVES = Object.freeze({ ArrowUp: -1, ArrowDown: 1 });

  constructor({ container, itemSelector, handleSelector, onReorder }) {
    this.container = container;
    this.itemSelector = itemSelector;
    this.handleSelector = handleSelector;
    this.onReorder = onReorder;
    this.dragged = null;
    this.container.addEventListener('pointerdown', event => this.onPointerDown(event));
    this.container.addEventListener('keydown', event => this.onKeydown(event));
  }

  items() {
    return [...this.container.querySelectorAll(this.itemSelector)];
  }

  onPointerDown(event) {
    const handle = event.target.closest(this.handleSelector);
    if (!handle || event.button !== 0) {
      return;
    }
    event.preventDefault();
    this.dragged = handle.closest(this.itemSelector);
    this.startOrder = this.items();
    this.dragged.classList.add(ListReorder.DRAGGING_CLASS);
    const onMove = moveEvent => this.onPointerMove(moveEvent);
    const onEnd = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      this.finishDrag();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  }

  onPointerMove(event) {
    const next = this.items()
      .filter(item => item !== this.dragged)
      .find(item => {
        const rect = item.getBoundingClientRect();
        return event.clientY < rect.top + rect.height / 2;
      });
    if (next !== this.dragged.nextElementSibling) {
      this.container.insertBefore(this.dragged, next ?? null);
    }
  }

  finishDrag() {
    this.dragged.classList.remove(ListReorder.DRAGGING_CLASS);
    this.dragged = null;
    const order = this.items();
    if (order.some((item, index) => item !== this.startOrder[index])) {
      this.onReorder(order);
    }
  }

  onKeydown(event) {
    const handle = event.target.closest(this.handleSelector);
    const step = ListReorder.KEY_MOVES[event.key];
    if (!handle || !event.altKey || !step) {
      return;
    }
    event.preventDefault();
    const item = handle.closest(this.itemSelector);
    const sibling = step < 0 ? item.previousElementSibling : item.nextElementSibling;
    if (!sibling?.matches(this.itemSelector)) {
      return;
    }
    if (step < 0) {
      sibling.before(item);
    } else {
      sibling.after(item);
    }
    handle.focus();
    this.onReorder(this.items());
  }
}
