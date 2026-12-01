/**
 * Shows `dialog` as a modal (top layer, backdrop, focus trapped, page inert), keeping its scroll. A dialog cannot
 * change mode while open, so one that is already open closes first; closing hides it and resets its scroll.
 *
 * An engine without modal `<dialog>`, or a dialog not in the document yet (a detached test fixture), shows nothing
 * and is left in the page flow: there is nothing to trap focus in, and the content stays usable.
 */
export function showDialog(dialog: HTMLDialogElement): void {
  if (!Reflect.has(dialog, 'showModal')) {
    return;
  }

  const { scrollTop } = dialog;

  if (dialog.open) {
    dialog.close();
  }

  try {
    dialog.showModal();
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'InvalidStateError')) {
      throw error;
    }

    return;
  }

  dialog.scrollTop = scrollTop;
}
