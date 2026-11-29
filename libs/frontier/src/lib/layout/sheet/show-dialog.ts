/**
 * Shows `dialog` as a modal (top layer, backdrop, focus trapped, page inert), keeping its scroll. A dialog cannot
 * change mode while open, so one that is already open closes first; closing hides it and resets its scroll.
 */
export function showDialog(dialog: HTMLDialogElement): void {
  const { scrollTop } = dialog;

  if (dialog.open) {
    dialog.close();
  }

  dialog.showModal();
  dialog.scrollTop = scrollTop;
}
