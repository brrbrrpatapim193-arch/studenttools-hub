import { initShell } from '../shell.js';
import { copyPlainText } from '../utilities/clipboard.js';

initShell();

const copyButton = document.querySelector('[data-copy-email]');
if (copyButton) {
  copyButton.addEventListener('click', async () => {
    const email = copyButton.dataset.copyEmail || '';
    const status = document.querySelector('[data-copy-email-status]');
    const ok = await copyPlainText(email);
    if (status) {
      status.textContent = ok ? 'Email address copied to the clipboard.' : 'Could not copy automatically. Select the address and copy it manually.';
      status.classList.toggle('status-text--error', !ok);
    }
  });
}
