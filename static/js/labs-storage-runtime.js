(function(){
if (globalThis.FaithSparksLabsStorage?.version === 2) return;
const cookieName = 'faithsparks_labs_owner';
const syncMetaKey = 'faithsparks.labs.syncmeta.v1';

function ownerScope() {
  return globalThis.document?.cookie?.match(/(?:^|;\\s*)faithsparks_labs_owner=([a-f0-9]{64})(?:;|$)/)?.[1];
}

const scope = ownerScope();
const prefix = scope ? 'faithsparks.labs.account.' + scope + '.' : '';
let nativeStorage = null;
try { nativeStorage = globalThis.localStorage; } catch (_) {}
const temporary = new Map();
const officialSite = /(^|\\.)faithsparksprintables\\.com$/i.test(globalThis.location?.hostname || '');
const labsStorageKey = key => prefix + key;
const canUseStorage = () => !officialSite || (scope && ownerScope() === scope);
const scopedStore = () => nativeStorage;

function storageKeys() {
  if (!canUseStorage()) return [...temporary.keys()];
  const store = scopedStore();
  if (!store) return [];
  return Object.keys(store).filter(key => key.startsWith(prefix) && key !== labsStorageKey(syncMetaKey))
    .map(key => key.slice(prefix.length));
}

function readMeta() {
  const store = scopedStore();
  try {
    const parsed = JSON.parse(store?.getItem(labsStorageKey(syncMetaKey)) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) { return {}; }
}

let meta = readMeta();
function migrateLegacyGameStorage() {
  if (!scope || !nativeStorage) return;
  const marker = 'faithsparks.labs.legacy-migrated.v1';
  try {
    if (nativeStorage.getItem(marker)) return;
    const keys = Object.keys(nativeStorage).filter(key =>
      !key.startsWith('faithsparks.labs.account.') &&
      key !== marker &&
      /^(faithsparks[._:-]|labs[._:-]|mathFact|grammar|geo[._:-]|latin[._:-]|scrollquest[._:-]|bodybeat[._:-]|chess[._:-]|caseyMailProfiles|tessasGames[._:-])/i.test(key)
    );
    const now = Date.now();
    for (const key of keys) {
      const value = nativeStorage.getItem(key);
      if (value !== null && nativeStorage.getItem(prefix + key) === null) {
        nativeStorage.setItem(prefix + key, value);
        meta[key] = {modifiedAt:now, deleted:false};
      }
    }
    nativeStorage.setItem(marker, '1');
    if (Object.keys(meta).length) nativeStorage.setItem(prefix + syncMetaKey, JSON.stringify(meta));
  } catch (_) {}
}
migrateLegacyGameStorage();
function writeMeta() {
  try { scopedStore()?.setItem(labsStorageKey(syncMetaKey), JSON.stringify(meta)); } catch (_) {}
}

let syncConfig = null;
let syncReady = false;
const pending = new Map();
let flushTimer = null;
let retryDelay = 2000;

function emitSync(status, message) {
  globalThis.FaithSparksLabsSyncState = {status, message};
  try { globalThis.dispatchEvent(new CustomEvent('faithsparks-labs-sync', {detail:{status,message}})); } catch (_) {}
}

globalThis.FaithSparksLabsSyncState = {
  status: scope && globalThis.location?.pathname?.startsWith('/labs/') ? 'checking' : 'local',
  message: scope && globalThis.location?.pathname?.startsWith('/labs/') ? 'Checking account sync…' : 'Saved on this device.',
};

function markChanged(key, deleted = false, value = '') {
  const modifiedAt = Date.now();
  meta[key] = {modifiedAt, deleted};
  writeMeta();
  pending.set(key, {key, value, deleted, modifiedAt});
  if (syncReady) scheduleFlush();
}

async function sendUpdates(items) {
  if (!syncConfig || !items.length) return;
  for (let index = 0; index < items.length; index += 5) {
    const response = await fetch('/labs/account-state', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': syncConfig.csrf,
        'X-Labs-Owner': syncConfig.owner,
      },
      body: JSON.stringify({items:items.slice(index,index + 5)}),
    });
    if (!response.ok) throw new Error('Cloud sync response ' + response.status);
  }
}

function scheduleFlush() {
  clearTimeout(flushTimer);
  flushTimer = setTimeout(async () => {
    if (!syncReady || !pending.size) return;
    const items = [...pending.values()];
    pending.clear();
    try {
      await sendUpdates(items);
      retryDelay = 2000;
      emitSync('synced', 'Family learning data is synced to this account.');
    } catch (_) {
      for (const item of items) {
        const current = pending.get(item.key);
        if (!current || current.modifiedAt < item.modifiedAt) pending.set(item.key, item);
      }
      emitSync('offline', 'Saved on this device. Cloud sync will retry when available.');
      const delay = retryDelay;
      retryDelay = Math.min(30000, retryDelay * 2);
      flushTimer = setTimeout(scheduleFlush, delay);
      return;
    }
    if (pending.size) scheduleFlush();
  }, 450);
}

const labsStorage = {
  get length() { return storageKeys().length; },
  key(index) { return storageKeys()[index] ?? null; },
  getItem(key) {
    if (!canUseStorage()) return temporary.get(key) ?? null;
    return scopedStore()?.getItem(labsStorageKey(key)) ?? null;
  },
  setItem(key, value) {
    const text = String(value);
    if (!canUseStorage()) temporary.set(key, text);
    else scopedStore()?.setItem(labsStorageKey(key), text);
    if (key !== syncMetaKey && scope) markChanged(key, false, text);
  },
  removeItem(key) {
    if (!canUseStorage()) temporary.delete(key);
    else scopedStore()?.removeItem(labsStorageKey(key));
    if (key !== syncMetaKey && scope) markChanged(key, true, '');
  },
};

if (scope && globalThis.location?.pathname?.startsWith('/labs/')) {
  const accountStorage = {
    get length() { return storageKeys().length; },
    key(index) { return storageKeys()[index] ?? null; },
    getItem(key) { return labsStorage.getItem(String(key)); },
    setItem(key, value) { labsStorage.setItem(String(key), value); },
    removeItem(key) { labsStorage.removeItem(String(key)); },
    clear() { for (const key of storageKeys()) labsStorage.removeItem(key); },
  };
  try { Object.defineProperty(globalThis, 'localStorage', {configurable:true, value:accountStorage}); } catch (_) {}
}

async function syncAccount() {
  if (!scope || !globalThis.location?.pathname?.startsWith('/labs/')) return;
  try {
    const response = await fetch('/labs/account-state', {credentials:'same-origin', headers:{Accept:'application/json'}});
    if (!response.ok) throw new Error('Cloud sync response ' + response.status);
    const data = await response.json();
    if (data.owner !== scope || !Array.isArray(data.items) || typeof data.csrf !== 'string') {
      throw new Error('Account sync identity mismatch');
    }
    syncConfig = {owner:data.owner, csrf:data.csrf};
    const remote = new Map(data.items.filter(item => item && typeof item.key === 'string').map(item => [item.key, item]));
    const store = scopedStore();
    if (!store) throw new Error('Browser storage unavailable');
    let changed = false;
    const uploads = [];

    for (const key of storageKeys()) {
      const localValue = store.getItem(labsStorageKey(key));
      const localMeta = meta[key] || {};
      const remoteItem = remote.get(key);
      if (!remoteItem) {
        const modifiedAt = Number(localMeta.modifiedAt) || Date.now();
        meta[key] = {modifiedAt, deleted:false};
        uploads.push({key, value:localValue || '', modifiedAt});
      } else if (localMeta.deleted && Number(localMeta.modifiedAt) > Number(remoteItem.modifiedAt || 0)) {
        uploads.push({key, deleted:true, modifiedAt:Number(localMeta.modifiedAt)});
      } else if (Number(localMeta.modifiedAt) > Number(remoteItem.modifiedAt || 0)) {
        uploads.push({key, value:localValue || '', modifiedAt:Number(localMeta.modifiedAt)});
      } else if (remoteItem.deleted) {
        if (localValue !== null) { store.removeItem(labsStorageKey(key)); changed = true; }
        meta[key] = {modifiedAt:Number(remoteItem.modifiedAt) || Date.now(), deleted:true};
      } else {
        if (localValue !== remoteItem.value) { store.setItem(labsStorageKey(key), remoteItem.value); changed = true; }
        meta[key] = {modifiedAt:Number(remoteItem.modifiedAt) || Date.now(), deleted:false};
      }
    }

    for (const [key, item] of remote) {
      if (meta[key] && storageKeys().includes(key)) continue;
      const localMeta = meta[key] || {};
      if (localMeta.deleted && Number(localMeta.modifiedAt) > Number(item.modifiedAt || 0)) {
        uploads.push({key, deleted:true, modifiedAt:Number(localMeta.modifiedAt)});
        continue;
      }
      if (item.deleted) {
        meta[key] = {modifiedAt:Number(item.modifiedAt) || Date.now(), deleted:true};
        continue;
      }
      if (!/^[A-Za-z0-9_.:-]{1,180}$/.test(key) || key === syncMetaKey) continue;
      store.setItem(labsStorageKey(key), String(item.value || ''));
      meta[key] = {modifiedAt:Number(item.modifiedAt) || Date.now(), deleted:false};
      changed = true;
    }
    writeMeta();
    if (uploads.length) {
      for (const item of uploads) pending.set(item.key, item);
      await sendUpdates(uploads);
      for (const item of uploads) {
        if (pending.get(item.key)?.modifiedAt === item.modifiedAt) pending.delete(item.key);
      }
    }
    syncReady = true;
    emitSync('synced', 'Family learning data is synced to this account.');
    if (changed) {
      const reloadKey = 'faithsparks-labs-cloud-reloaded:' + scope;
      let alreadyReloaded = false;
      try { alreadyReloaded = sessionStorage.getItem(reloadKey) === '1'; } catch (_) {}
      if (!alreadyReloaded) {
        try { sessionStorage.setItem(reloadKey, '1'); } catch (_) {}
        globalThis.location.reload();
        return;
      }
    } else {
      try { sessionStorage.removeItem('faithsparks-labs-cloud-reloaded:' + scope); } catch (_) {}
    }
    if (pending.size) scheduleFlush();
  } catch (_) {
    syncReady = true;
    emitSync('offline', 'Saved on this device. Cloud sync will retry when available.');
    if (pending.size) {
      const delay = retryDelay;
      retryDelay = Math.min(30000, retryDelay * 2);
      flushTimer = setTimeout(scheduleFlush, delay);
    }
  }
}

const syncPromise = syncAccount();

if (scope) {
  const checkOwner = () => {
    if (ownerScope() !== scope) {
      document.documentElement.hidden = true;
      location.reload();
    }
  };
  globalThis.addEventListener?.('pageshow', checkOwner);
  globalThis.addEventListener?.('focus', checkOwner);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkOwner();
  });
  globalThis.cookieStore?.addEventListener('change', event => {
    if ([...event.changed, ...event.deleted].some(cookie => cookie.name === cookieName)) checkOwner();
  });
}

globalThis.FaithSparksLabsStorage = {labsStorage, labsStorageKey, syncPromise, version:2};
})();