// Each request owns a single worksheet. Keyboard focus stays on the button
// while saving, so guard the handler as well as exposing the pending state.
export function bindFavorites(form) {
  const notice = document.getElementById('favoriteNotice');
  const token = form.querySelector('input[name="csrf_token"]')?.value;
  let dismiss;
  form.querySelectorAll('.fav-btn').forEach(button => {
    const row = button.closest('.card');
    const label = button.querySelector('span');
    const error = row.querySelector('.favorite-error');
    button.addEventListener('click', async () => {
      if (button.hasAttribute('aria-busy')) return;
      const favorite = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-busy', 'true');
      button.setAttribute('aria-disabled', 'true');
      label.textContent = favorite ? 'Saving…' : 'Removing…';
      error.hidden = true;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      let confirmed = false;
      try {
        const response = await fetch(button.dataset.url, {
          method: 'POST', credentials: 'same-origin', redirect: 'error',
          signal: controller.signal,
          headers: {'X-CSRFToken': token, 'Content-Type': 'application/json', Accept: 'application/json'},
          body: JSON.stringify({favorite}),
        });
        const result = response.ok && await response.json();
        if (result?.ok !== true || result.favorite !== favorite) throw new Error('Unconfirmed favorite');
        confirmed = true;
      } catch {
        error.textContent = 'Couldn’t confirm your change. Check your connection or sign in again, then retry.';
        error.hidden = false;
        return;
      } finally {
        clearTimeout(timeout);
        button.removeAttribute('aria-disabled');
        button.removeAttribute('aria-busy');
        if (!confirmed) label.textContent = favorite ? 'Save' : 'Saved';
      }
      button.setAttribute('aria-pressed', String(favorite));
      button.classList.toggle('just-saved', favorite);
      button.title = favorite ? 'Remove from favorites' : 'Save to favorites';
      label.textContent = favorite ? 'Saved' : 'Save';
      row.dataset.favorite = String(favorite);
      const title = row.querySelector('.title')?.dataset.title || 'Worksheet';
      const filtered = document.getElementById('favOnly').checked && !favorite;
      if (filtered) {
        const visible = [...form.querySelectorAll('.card:not([hidden]) .fav-btn')];
        const i = visible.indexOf(button);
        const moveFocus = document.activeElement === button;
        document.dispatchEvent(new Event('history:refilter'));
        if (moveFocus) (visible[i+1] || visible[i-1] || document.querySelector('#savedFilter button')).focus();
      }
      clearTimeout(dismiss);
      notice.textContent = title + (favorite ? ' saved to favorites.' : ' removed from favorites.');
      notice.classList.toggle('visible', filtered);
      if (filtered) dismiss = setTimeout(() => notice.classList.remove('visible'), 2800);
    });
  });
}
