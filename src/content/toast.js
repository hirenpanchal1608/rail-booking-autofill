class Toast {
  static DISPLAY_MS = 6000;

  static show(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `irctc-autofill-toast irctc-autofill-toast--${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), Toast.DISPLAY_MS);
  }
}
