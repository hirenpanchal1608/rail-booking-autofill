class PassengerSelection {
  static applyLimit(checkboxes) {
    const canSelectMore = PassengerSelection.canSelectMore(checkboxes);
    checkboxes.forEach(checkbox => checkbox.disabled = !checkbox.checked && !canSelectMore);
    return PassengerSelection.selectedCount(checkboxes);
  }

  static canSelectMore(checkboxes) {
    return PassengerSelection.selectedCount(checkboxes) < AUTOFILL_CONFIG.MAX_SELECTED_PASSENGERS;
  }

  static selectedCount(checkboxes) {
    return checkboxes.filter(checkbox => checkbox.checked).length;
  }

  static summary(selectedCount) {
    return `${selectedCount} of max ${AUTOFILL_CONFIG.MAX_SELECTED_PASSENGERS} selected`;
  }
}
