import {mountPlayers} from './labs-players.js';

const root = document.getElementById('family-player-manager');
if (root) {
  mountPlayers(root, {
    game: 'learning-home',
    limit: 1,
    roleName: 'learner',
    legend: 'Learners in this family',
  });
}

const status = document.getElementById('family-sync-status');
function updateSync(event) {
  if (!status) return;
  const detail = event?.detail || {};
  status.textContent = detail.message || 'Family learning data is saved on this device.';
  status.dataset.state = detail.status || 'local';
}
window.addEventListener('faithsparks-labs-sync', updateSync);
if (window.FaithSparksLabsSyncState) updateSync({detail:window.FaithSparksLabsSyncState});
