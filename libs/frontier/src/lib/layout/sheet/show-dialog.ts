/**
 * Shows `dialog` as a modal (top layer, backdrop, focus trapped, page inert), keeping its scroll. A dialog cannot
 * change mode while open, so one that is already open closes first; closing hides it and resets its scroll.
 */
export function showDialog(dialog: HTMLDialogElement): void {
  // A dialog outside the document cannot be a modal: it waits for the page to take it in (a detached test fixture).
  if (!dialog.isConnected) {
    return;
  }

  const { scrollTop } = dialog;

  if (dialog.open) {
    dialog.close();
  }

  dialog.showModal();
  dialog.scrollTop = scrollTop;
}
