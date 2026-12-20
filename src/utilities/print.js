/** Print a dedicated, screen-hidden section as the only printed content. */
export function printHtmlSection(sectionId, html) {
  const section = document.getElementById(sectionId);
  if (!section) return false;
  section.innerHTML = html;
  document.body.classList.add('print-mode');

  const cleanup = () => {
    document.body.classList.remove('print-mode');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);

  try {
    if (typeof window.print === 'function') window.print();
  } catch {
    // Ignore print failures (for example, in embedded browsers).
  }
  window.setTimeout(cleanup, 10000);
  return true;
}
