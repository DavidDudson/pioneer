/** `localStorage` of the document's window, or undefined when the browser blocks it. */
export function openStorage(document: Document): Storage | undefined {
  try {
    return document.defaultView?.localStorage;
  } catch {
    return undefined;
  }
}
