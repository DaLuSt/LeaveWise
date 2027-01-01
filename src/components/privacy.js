/**
 * Privacy and security statement.
 *
 * Static content only: describes what the app stores in the browser's
 * LocalStorage and confirms that no personal data is sent to servers or
 * third parties (no backend, accounts, analytics or tracking).
 */

import { esc } from './dom.js';

/** @returns {string} privacy and security statement HTML */
export function render(ctx) {
  return `
    <div class="page-heading">
      <h1>${esc(ctx.t('privacy.title'))}</h1>
    </div>
    <article class="card privacy-statement">
      <p>${esc(ctx.t('privacy.intro'))}</p>
      <h2>${esc(ctx.t('privacy.storedTitle'))}</h2>
      <p>${esc(ctx.t('privacy.storedText'))}</p>
      <h2>${esc(ctx.t('privacy.persistenceTitle'))}</h2>
      <p>${esc(ctx.t('privacy.persistenceText'))}</p>
      <h2>${esc(ctx.t('privacy.personalDataTitle'))}</h2>
      <p>${esc(ctx.t('privacy.personalDataText'))}</p>
      <h2>${esc(ctx.t('privacy.securityTitle'))}</h2>
      <p>${esc(ctx.t('privacy.securityText'))}</p>
    </article>`;
}

export const actions = {};
export const forms = {};
export const changes = {};
