(() => {
  const config = window.WEEKFLOW_TODAY_CONFIG;
  const byId = (id) => document.getElementById(id);
  const app = byId("todayApp");
  const loading = byId("todayLoading");
  const loadError = byId("todayLoadError");
  const loadErrorMessage = byId("todayLoadErrorMessage");
  const retryButton = byId("retryButton");
  const form = byId("captureForm");
  const titleInput = byId("captureTitle");
  const areaInput = byId("captureArea");
  const personInput = byId("capturePerson");
  const dueInput = byId("captureDue");
  const priorityInput = byId("capturePriority");
  const captureSubmit = byId("captureSubmit");
  const cancelCaptureEdit = byId("cancelCaptureEdit");
  const statusLine = byId("saveStatus");
  const board = byId("todayBoard");
  const DRAFT_KEY = "weekflow-today-unsaved-v1";

  let state = null;
  let family = null;
  let today = null;
  let household = null;
  let meals = null;
  let medical = null;
  let travel = null;
  let homeschool = null;
  let logistics = null;
  let sourceErrors = {};
  let householdSaving = false;
  let mealsSaving = false;
  let medicalSaving = false;
  let travelSaving = false;
  let saveTimer = null;
  let saveInFlight = false;
  let dirty = false;
  const receipts = new Map();
  let showAllLater = false;

  const sectionConfig = {
    overdue: ["overdueSection", "overdueList", "overdueBadge"],
    dueToday: ["dueTodaySection", "dueTodayList", "dueTodayBadge"],
    attention: ["attentionSection", "attentionList", "attentionBadge"],
    waiting: ["waitingSection", "waitingList", "waitingBadge"],
    later: ["laterSection", "laterList", "laterBadge"],
    completed: ["completedSection", "completedList", "completedBadge"],
  };

  function nowIso() {
    return new Date().toISOString();
  }

  async function timedFetch(url, options = {}, timeoutMs = 12000) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } catch (error) {
      if (error.name === "AbortError") throw new Error("This is taking longer than expected. Please try again.");
      throw error;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function jsonRequest(url, options = {}) {
    const response = await timedFetch(url, {
      ...options,
      headers: { Accept: "application/json", ...(options.headers || {}) },
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(payload.error || "Please try again.");
      error.status = response.status;
      throw error;
    }
    return payload;
  }

  function newId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function setStatus(message, error = false) {
    statusLine.textContent = message;
    statusLine.classList.toggle("is-error", error);
  }

  function storeDraft() {
    if (!state) return;
    try {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({
        revision: state.revision,
        items: state.items,
        saved_at: nowIso(),
      }));
    } catch (_error) { /* The network save remains the source of truth. */ }
  }

  function readDraft() {
    try {
      const draft = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) || "null");
      return draft && Number.isInteger(draft.revision) && Array.isArray(draft.items) ? draft : null;
    } catch (_error) {
      return null;
    }
  }

  function clearDraft() {
    try { window.sessionStorage.removeItem(DRAFT_KEY); } catch (_error) { /* no-op */ }
  }

  function mergeNewerDraftItems(remoteItems, draftItems) {
    const merged = remoteItems.map((item) => ({ ...item }));
    const positions = new Map(merged.map((item, index) => [item.id, index]));
    let changed = false;
    draftItems.forEach((item) => {
      if (!item || typeof item.id !== "string") return;
      const position = positions.get(item.id);
      if (position === undefined) {
        positions.set(item.id, merged.length);
        merged.push(item);
        changed = true;
        return;
      }
      const remote = merged[position];
      if (String(item.updated_at || "") > String(remote.updated_at || "")) {
        merged[position] = item;
        changed = true;
      }
    });
    return { items: merged, changed };
  }

  function personById(personId) {
    return family.people.find((person) => person.id === personId);
  }

  function compareItems(left, right) {
    const leftDue = left.due_date || "9999-12-31";
    const rightDue = right.due_date || "9999-12-31";
    if (leftDue !== rightDue) return leftDue.localeCompare(rightDue);
    const weight = { high: 0, normal: 1, low: 2 };
    if (weight[left.priority] !== weight[right.priority]) {
      return weight[left.priority] - weight[right.priority];
    }
    return left.created_at.localeCompare(right.created_at);
  }

  function householdItems() {
    return (household?.occurrences || []).filter((item) => item.date === today).map((item) => ({
      id: item.id,
      title: item.title,
      area: "home",
      assigned_person_id: item.assigned_person_id,
      due_date: item.date,
      priority: "normal",
      status: item.completed ? "completed" : "open",
      created_at: `${item.date}T00:00:00+00:00`,
      updated_at: item.completed_at || `${item.date}T00:00:00+00:00`,
      completed_at: item.completed_at,
      source: "household",
      time_of_day: item.time_of_day,
      estimated_minutes: item.estimated_minutes,
    }));
  }

  function mealHandoffItems() {
    return (meals?.handoffs || []).map((item) => ({
      id: item.id,
      title: item.title,
      area: "meals",
      assigned_person_id: item.assigned_person_id,
      due_date: item.due_date,
      priority: "normal",
      status: item.status,
      created_at: item.created_at,
      updated_at: item.updated_at,
      completed_at: item.completed_at,
      source: "meals",
      kind: item.kind,
      time_of_day: item.time_of_day,
    }));
  }

  function travelHandoffItems() {
    return (travel?.handoffs || []).map((item) => ({
      id: item.id, title: item.title, area: "travel", assigned_person_id: item.assigned_person_id,
      due_date: item.due_date, priority: "normal", status: item.status, created_at: item.created_at,
      updated_at: item.updated_at, completed_at: item.completed_at, source: "travel",
      kind: item.kind, time_of_day: item.time_of_day,
    }));
  }

  function medicalItems() {
    return (medical?.items || []).map((item) => ({
      id: item.id, title: item.title, area: "medical", assigned_person_id: item.assigned_person_id,
      due_date: item.date, priority: "normal", status: item.status, created_at: item.created_at,
      updated_at: item.updated_at, completed_at: item.completed_at, source: "medical",
      kind: item.kind, time: item.time, for_person_id: item.for_person_id,
    }));
  }

  function visibleItems() {
    return [...state.items, ...householdItems(), ...mealHandoffItems(), ...medicalItems(), ...travelHandoffItems()];
  }

  function categorizeItems() {
    const groups = {
      overdue: [],
      dueToday: [],
      attention: [],
      waiting: [],
      later: [],
      completed: [],
    };
    visibleItems().forEach((item) => {
      if (item.status === "completed") {
        groups.completed.push(item);
      } else if (item.status === "waiting") {
        groups.waiting.push(item);
      } else if (item.due_date && item.due_date < today) {
        groups.overdue.push(item);
      } else if (item.due_date === today) {
        groups.dueToday.push(item);
      } else if (item.priority === "high") {
        groups.attention.push(item);
      } else {
        groups.later.push(item);
      }
    });
    Object.entries(groups).forEach(([key, items]) => {
      if (key === "completed") {
        items.sort((left, right) => (right.completed_at || "").localeCompare(left.completed_at || ""));
        groups.completed = items.slice(0, 8);
      } else {
        items.sort(compareItems);
      }
    });
    return groups;
  }

  function formatDue(dueDate) {
    if (!dueDate) return null;
    if (dueDate === today) return "Today";
    const parts = dueDate.split("-").map(Number);
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" })
      .format(new Date(parts[0], parts[1] - 1, parts[2]));
  }

  function metaSpan(text, className = "") {
    const span = document.createElement("span");
    span.textContent = text;
    if (className) span.className = className;
    return span;
  }

  function actionButton(label, action, itemId, className = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.action = action;
    button.dataset.itemId = itemId;
    if (className) button.className = className;
    return button;
  }

  function itemCard(item) {
    const article = document.createElement("article");
    article.className = "wft-item";
    article.dataset.itemId = item.id;

    const check = actionButton("✓", item.status === "completed" ? "undo" : "complete", item.id, "wft-check");
    if (item.source) check.dataset.source = item.source;
    check.setAttribute("aria-label", item.status === "completed" ? `Restore ${item.title}` : `Complete ${item.title}`);

    const copy = document.createElement("div");
    copy.className = "wft-item-copy";
    const heading = document.createElement("strong");
    heading.textContent = item.title;
    copy.appendChild(heading);
    const meta = document.createElement("div");
    meta.className = "wft-item-meta";
    meta.appendChild(metaSpan(config.areaLabels[item.area] || item.area));
    const person = item.assigned_person_id ? personById(item.assigned_person_id) : null;
    if (person) {
      const assigned = metaSpan(person.name);
      const dot = document.createElement("i");
      dot.style.setProperty("--person", person.color);
      assigned.prepend(dot);
      meta.appendChild(assigned);
    }
    const due = formatDue(item.due_date);
    if (due) meta.appendChild(metaSpan(`Due ${due}`));
    if (item.priority === "high") meta.appendChild(metaSpan("Important"));
    if (item.status === "waiting") meta.appendChild(metaSpan("Waiting"));
    if (item.source === "household") meta.appendChild(metaSpan(`${item.time_of_day === "anytime" ? "Any time" : item.time_of_day.charAt(0).toUpperCase() + item.time_of_day.slice(1)} · ${item.estimated_minutes} min`));
    if (item.source === "meals") {
      const kind = item.kind === "shopping" ? "Shopping" : item.kind === "prep" ? "Meal preparation" : "Meal step";
      const time = item.time_of_day === "anytime" ? "Any time" : item.time_of_day.charAt(0).toUpperCase() + item.time_of_day.slice(1);
      meta.appendChild(metaSpan(`${kind} · ${time}`));
    }
    if (item.source === "travel") {
      const kinds = { packing: "Packing", booking: "Booking", hosting: "Hosting", errand: "Travel errand", other: "Travel preparation" };
      const time = item.time_of_day === "anytime" ? "Any time" : item.time_of_day.charAt(0).toUpperCase() + item.time_of_day.slice(1);
      meta.appendChild(metaSpan(`${kinds[item.kind] || "Travel preparation"} · ${time}`));
    }
    if (item.source === "medical") {
      const kinds = { appointment: "Appointment", refill: "Refill reminder", form: "Form", records: "Records request", billing: "Insurance or billing", vaccine: "Vaccination reminder", other: "Care follow-up" };
      const forPerson = personById(item.for_person_id);
      meta.appendChild(metaSpan([kinds[item.kind] || "Care follow-up", forPerson ? `For ${forPerson.name}` : null, item.time || null].filter(Boolean).join(" · ")));
    }
    copy.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "wft-item-actions";
    if (item.source === "household" || item.source === "meals" || item.source === "medical" || item.source === "travel") {
      const sourceAction = actionButton(item.status === "completed" ? "Undo" : "Done", item.status === "completed" ? "undo" : "complete", item.id);
      sourceAction.dataset.source = item.source;
      actions.appendChild(sourceAction);
    } else if (item.status === "completed") {
      actions.appendChild(actionButton("Undo", "undo", item.id));
    } else if (item.status === "waiting") {
      actions.appendChild(actionButton("Resume", "resume", item.id));
    } else {
      actions.appendChild(actionButton("Wait", "wait", item.id));
    }
    if (!item.source) {
      if (item.status !== "completed") actions.appendChild(actionButton("Edit", "edit", item.id));
      actions.appendChild(actionButton("Remove", "remove", item.id, "is-remove"));
    }
    article.append(check, copy, actions);
    return article;
  }

  function renderSection(name, items) {
    const [sectionId, listId, badgeId] = sectionConfig[name];
    const section = byId(sectionId);
    const list = byId(listId);
    const visible = name === "later" && !showAllLater ? items.slice(0, 8) : items;
    section.hidden = items.length === 0;
    byId(badgeId).textContent = name === "later" && visible.length < items.length ? `${visible.length} of ${items.length}` : String(items.length);
    if (name === "later") byId("showAllLater").hidden = showAllLater || items.length <= 8;
    list.replaceChildren(...visible.map(itemCard));
    // Leave Undo at the task's old position. A second tap there must never
    // complete the next task that just moved up.
    const rows = [...receipts.values()].filter(row => row.listId === listId);
    for (const row of rows.sort((a, b) => a.index - b.index)) {
      const item = state.items.find(it => it.id === row.id && it.status === "completed");
      if (item) showReceipt(list, section, item, row);
    }
  }

  function showReceipt(list, section, item, row) {
    section.hidden = false;
    const notice = document.createElement("div");
    notice.className = "wft-item wft-receipt";
    notice.style.minHeight = row.height + "px";
    const mark = metaSpan("✓", "wft-mark");
    if (row.fresh) mark.classList.add("just-finished");
    row.fresh = false;
    mark.setAttribute("aria-hidden", "true");
    const undo = actionButton("Undo", "undo", item.id);
    undo.setAttribute("aria-label", "Undo completion of " + item.title);
    notice.append(mark, metaSpan(item.title + " · Done"), undo);
    list.insertBefore(notice, list.children[row.index] || null);
  }

  function renderSummary(groups) {
    byId("dueTodayCount").textContent = String(groups.dueToday.length);
    byId("overdueCount").textContent = String(groups.overdue.length);
    byId("waitingCount").textContent = String(groups.waiting.length);
    byId("openCount").textContent = String(
      groups.overdue.length + groups.dueToday.length + groups.attention.length + groups.later.length,
    );
  }

  function render() {
    const groups = categorizeItems();
    Object.entries(groups).forEach(([name, items]) => renderSection(name, items));
    renderSummary(groups);
    byId("emptyState").hidden = visibleItems().length > 0;
  }

  function scheduleSave(message = "Saving…") {
    dirty = true;
    storeDraft();
    setStatus(message);
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(flushSave, 180);
  }

  async function flushSave({ keepalive = false } = {}) {
    saveTimer = null;
    if (saveInFlight || !dirty) return;
    saveInFlight = true;
    dirty = false;
    const itemsSnapshot = JSON.parse(JSON.stringify(state.items));
    try {
      const requestOptions = {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": config.csrfToken,
        },
        body: JSON.stringify({ revision: state.revision, items: itemsSnapshot }),
        keepalive,
      };
      const response = keepalive
        ? await fetch(config.stateUrl, requestOptions)
        : await timedFetch(config.stateUrl, requestOptions);
      const payload = await response.json().catch(() => ({}));
      if (response.status === 409) {
        clearDraft();
        await loadState({ quiet: true, recoverDraft: false });
        setStatus("This list changed in another browser. We refreshed it so nothing gets overwritten.", true);
        return;
      }
      if (!response.ok || !Number.isInteger(payload.revision)) throw new Error(payload.error || "Your change could not be saved.");
      state.revision = payload.revision;
      state.updated_at = payload.updated_at;
      if (dirty) {
        storeDraft();
        setStatus("Saving newer changes…");
      } else {
        clearDraft();
        setStatus("Saved to your family list");
      }
    } catch (error) {
      dirty = true;
      setStatus(`${error.message} We’ll retry automatically.`, true);
      saveTimer = window.setTimeout(flushSave, 5000);
    } finally {
      saveInFlight = false;
      if (dirty && !saveTimer) scheduleSave();
    }
  }

  function mutateItem(itemId, mutation) {
    const item = state.items.find((candidate) => candidate.id === itemId);
    if (!item) return;
    mutation(item);
    item.updated_at = nowIso();
    render();
    scheduleSave();
  }

  function handleBoardAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const { action, itemId } = button.dataset;
    if (button.dataset.source === "household") {
      saveHouseholdOccurrence(itemId, action === "complete");
      return;
    }
    if (button.dataset.source === "meals") {
      saveMealHandoff(itemId, action === "complete");
      return;
    }
    if (button.dataset.source === "travel") {
      saveTravelHandoff(itemId, action === "complete");
      return;
    }
    if (button.dataset.source === "medical") {
      saveMedicalItem(itemId, action === "complete");
      return;
    }
    if (action === "remove") {
      const item = state.items.find((candidate) => candidate.id === itemId);
      if (!item || !window.confirm(`Remove “${item.title}”?`)) return;
      receipts.clear();
      state.items = state.items.filter((candidate) => candidate.id !== itemId);
      render();
      scheduleSave();
      return;
    }
    if (action === "edit") {
      const item = state.items.find((candidate) => candidate.id === itemId);
      if (!item) return;
      form.elements.item_id.value = item.id;
      titleInput.value = item.title;
      areaInput.value = item.area;
      personInput.value = item.assigned_person_id || "";
      dueInput.value = item.due_date || "";
      priorityInput.value = item.priority;
      captureSubmit.textContent = "Save";
      cancelCaptureEdit.hidden = false;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      titleInput.focus();
      return;
    }
    const row = button.closest(".wft-item");
    const list = row.parentElement;
    const receipt = receipts.get(itemId);
    if (action === "complete") {
      // Count earlier receipts too, or completing a second row moves the third
      // row under the same finger. These positions are local to this board.
      receipts.set(itemId, {
        id:itemId, listId:list.id, index:Array.from(list.children).indexOf(row),
        height:row.getBoundingClientRect().height, fresh:true,
        previous:state.items.find(item => item.id === itemId)?.status,
      });
    } else if (action === "undo") {
      receipts.delete(itemId);
    } else {
      receipts.clear();
    }
    mutateItem(itemId, (item) => {
      if (action === "complete") {
        item.status = "completed";
        item.completed_at = nowIso();
      } else if (action === "wait") {
        item.status = "waiting";
        item.completed_at = null;
      } else {
        item.status = action === "undo" && receipt?.previous === "waiting" ? "waiting" : "open";
        item.completed_at = null;
      }
    });
    if (action === "complete") {
      const undo = Array.from(board.querySelectorAll(".wft-receipt button")).find(b => b.dataset.itemId === itemId);
      undo?.focus({preventScroll:true});
    } else {
      const restored = Array.from(board.querySelectorAll(".wft-item")).find(card => card.dataset.itemId === itemId);
      (restored?.querySelector(".wft-check") || titleInput).focus({preventScroll:event.detail !== 0});
    }
  }

  async function saveHouseholdOccurrence(occurrenceId, completed) {
    if (householdSaving) {
      setStatus("Finishing the previous household change…");
      return;
    }
    const previous = JSON.parse(JSON.stringify(household));
    if (completed) household.completions[occurrenceId] = nowIso();
    else delete household.completions[occurrenceId];
    const occurrence = household.occurrences.find((item) => item.id === occurrenceId);
    if (occurrence) {
      occurrence.completed = completed;
      occurrence.completed_at = household.completions[occurrenceId] || null;
    }
    render();
    householdSaving = true;
    setStatus("Saving responsibility…");
    try {
      const payload = await jsonRequest(config.householdStateUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": config.csrfToken },
        body: JSON.stringify({ revision: household.revision, routines: household.routines, completions: household.completions }),
      });
      household = payload;
      render();
      setStatus(completed ? "Responsibility completed" : "Responsibility restored");
    } catch (error) {
      household = previous;
      if (error.status === 409) { try { household = await jsonRequest(config.householdStateUrl); } catch (_refreshError) { /* retain the last known-good copy */ } }
      render();
      setStatus(error.status === 409 ? "Household work changed in another browser. We refreshed before overwriting anything." : error.message, true);
    } finally {
      householdSaving = false;
    }
  }

  async function saveMealHandoff(handoffId, completed) {
    if (mealsSaving) { setStatus("Finishing the previous meal change…"); return; }
    const item = meals?.handoffs.find((candidate) => candidate.id === handoffId);
    if (!item) return;
    const previous = JSON.parse(JSON.stringify(meals));
    const timestamp = nowIso();
    item.status = completed ? "completed" : "open";
    item.completed_at = completed ? timestamp : null;
    item.updated_at = timestamp;
    render(); mealsSaving = true; setStatus("Saving meal handoff…");
    try {
      meals = await jsonRequest(config.mealsStateUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": config.csrfToken },
        body: JSON.stringify({ revision: meals.revision, meals: meals.meals, handoffs: meals.handoffs }),
      });
      render(); setStatus(completed ? "Meal handoff completed" : "Meal handoff restored");
    } catch (error) {
      meals = previous;
      if (error.status === 409) { try { meals = await jsonRequest(config.mealsStateUrl); } catch (_refreshError) { /* retain the last known-good copy */ } }
      render(); setStatus(error.status === 409 ? "Meals changed in another browser. We refreshed before overwriting anything." : error.message, true);
    } finally { mealsSaving = false; }
  }

  async function saveTravelHandoff(handoffId, completed) {
    if (travelSaving) { setStatus("Finishing the previous travel change…"); return; }
    const item = travel?.handoffs.find((candidate) => candidate.id === handoffId);
    if (!item) return;
    const previous = JSON.parse(JSON.stringify(travel)); const timestamp = nowIso();
    item.status = completed ? "completed" : "open"; item.completed_at = completed ? timestamp : null; item.updated_at = timestamp;
    render(); travelSaving = true; setStatus("Saving travel handoff…");
    try {
      travel = await jsonRequest(config.travelStateUrl, { method: "PUT", headers: { "Content-Type": "application/json", "X-CSRF-Token": config.csrfToken }, body: JSON.stringify({ revision: travel.revision, plans: travel.plans, handoffs: travel.handoffs }) });
      render(); setStatus(completed ? "Travel handoff completed" : "Travel handoff restored");
    } catch (error) {
      travel = previous; if (error.status === 409) { try { travel = await jsonRequest(config.travelStateUrl); } catch (_refreshError) { /* retain the last known-good copy */ } }
      render(); setStatus(error.status === 409 ? "Travel plans changed in another browser. We refreshed before overwriting anything." : error.message, true);
    } finally { travelSaving = false; }
  }

  async function saveMedicalItem(itemId, completed) {
    if (medicalSaving) { setStatus("Finishing the previous care change…"); return; }
    const item = medical?.items.find((candidate) => candidate.id === itemId); if (!item) return;
    const previous = JSON.parse(JSON.stringify(medical)); const timestamp = nowIso();
    item.status = completed ? "completed" : "open"; item.completed_at = completed ? timestamp : null; item.updated_at = timestamp;
    render(); medicalSaving = true; setStatus("Saving care reminder…");
    try {
      medical = await jsonRequest(config.medicalStateUrl, { method: "PUT", headers: { "Content-Type": "application/json", "X-CSRF-Token": config.csrfToken }, body: JSON.stringify({ revision: medical.revision, items: medical.items }) });
      render(); setStatus(completed ? "Care reminder completed" : "Care reminder restored");
    } catch (error) {
      medical = previous; if (error.status === 409) { try { medical = await jsonRequest(config.medicalStateUrl); } catch (_refreshError) { /* retain the last known-good copy */ } }
      render(); setStatus(error.status === 409 ? "Care reminders changed in another browser. We refreshed before overwriting anything." : error.message, true);
    } finally { medicalSaving = false; }
  }

  function renderFamily() {
    const configuredPeople = family.configured ? family.people : [];
    const peopleContainer = byId("familyPeople");
    peopleContainer.replaceChildren(...configuredPeople.map((person) => {
      const span = document.createElement("span");
      span.className = "wft-person";
      const dot = document.createElement("i");
      dot.style.setProperty("--person", person.color);
      span.append(dot, document.createTextNode(person.name));
      return span;
    }));
    personInput.replaceChildren(new Option("Anyone", ""), ...configuredPeople.map((person) => new Option(person.name, person.id)));
    byId("familyGreeting").textContent = family.configured
      ? `${family.name} in one calm view.`
      : "Set up your family, then keep the next loose end here.";
    byId("todaySetupNotice").hidden = family.configured;
    byId("planningTools").hidden = !family.configured;
    const parts = today.split("-").map(Number);
    byId("todayLabel").textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "long", month: "long", day: "numeric",
    }).format(new Date(parts[0], parts[1] - 1, parts[2]));
    const warning = byId("sourceWarning");
    const names = Object.keys(sourceErrors);
    warning.hidden = names.length === 0;
    byId("sourceWarningText").textContent = names.length ? `Some areas are temporarily unavailable: ${names.join(", ")}. We’re showing the rest of your day.` : "";
  }

  function renderCommandCards() {
    const parentHelp = homeschool?.parent_help || [];
    const parentCard = byId("parentHelpCard");
    const parentList = byId("parentHelpList");
    parentCard.hidden = parentHelp.length === 0;
    parentList.replaceChildren(...parentHelp.map((entry) => {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = entry.title;
      const detail = document.createElement("span");
      detail.textContent = `${entry.student_names?.join(" + ") || "Student"} · ${entry.parent_minutes} min with parent`;
      item.append(title, detail);
      return item;
    }));
    const plan = logistics?.plan;
    const logisticsCard = byId("logisticsCard");
    logisticsCard.hidden = !plan;
    if (plan) {
      const openIssues = (plan.issues || []).length;
      byId("logisticsSummary").textContent = openIssues
        ? `${openIssues} handoff${openIssues === 1 ? "" : "s"} need${openIssues === 1 ? "s" : ""} a decision today.`
        : "Today’s rides and responsibilities are covered.";
    }
    byId("commandCards").hidden = parentHelp.length === 0 && !plan;
  }

  async function loadState({ quiet = false, recoverDraft = true } = {}) {
    if (!quiet) {
      loading.hidden = false;
      loadError.hidden = true;
    }
    try {
      const response = await timedFetch(config.stateUrl, { headers: { Accept: "application/json" } });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Please try again.");
      state = {
        revision: payload.revision,
        items: payload.items,
        updated_at: payload.updated_at,
      };
      const draft = recoverDraft ? readDraft() : null;
      if (draft?.revision === state.revision) {
        state.items = draft.items;
        dirty = true;
      } else if (draft) {
        const recovered = mergeNewerDraftItems(state.items, draft.items);
        state.items = recovered.items;
        dirty = recovered.changed;
        if (!recovered.changed) clearDraft();
      }
      family = payload.family;
      today = payload.today;
      household = payload.household;
      meals = payload.meals;
      medical = payload.medical;
      travel = payload.travel;
      homeschool = payload.homeschool || null;
      logistics = payload.logistics || null;
      sourceErrors = payload.source_errors || {};
      renderFamily();
      renderCommandCards();
      render();
      app.hidden = false;
      loading.hidden = true;
      loadError.hidden = true;
      if (dirty) scheduleSave("Recovered your last thought — saving…");
    } catch (error) {
      if (quiet) throw error;
      loading.hidden = true;
      app.hidden = true;
      loadErrorMessage.textContent = error.message;
      loadError.hidden = false;
    }
  }

  function resetCaptureForm() {
    form.reset();
    form.elements.item_id.value = "";
    captureSubmit.textContent = "Remember it";
    cancelCaptureEdit.hidden = true;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = titleInput.value.trim().replace(/\s+/g, " ");
    if (!title) return;
    const timestamp = nowIso();
    const itemId = form.elements.item_id.value;
    const existing = state.items.find((candidate) => candidate.id === itemId);
    const next = {
      id: itemId || newId(), title, area: areaInput.value,
      assigned_person_id: personInput.value || null, due_date: dueInput.value || null,
      priority: priorityInput.value, status: existing?.status || "open",
      created_at: existing?.created_at || timestamp, updated_at: timestamp,
      completed_at: existing?.completed_at || null,
    };
    if (existing) state.items = state.items.map((candidate) => candidate.id === itemId ? next : candidate);
    else state.items.push(next);
    receipts.clear();
    resetCaptureForm();
    render();
    scheduleSave();
    titleInput.focus();
  });
  board.addEventListener("click", handleBoardAction);
  retryButton.addEventListener("click", () => loadState());
  byId("retrySourcesButton").addEventListener("click", () => loadState({ quiet: true }).catch(() => {}));
  byId("showAllLater").addEventListener("click", () => { showAllLater = true; render(); });
  cancelCaptureEdit.addEventListener("click", resetCaptureForm);
  window.addEventListener("online", () => {
    if (dirty) flushSave();
  });
  window.addEventListener("pagehide", () => {
    if (!dirty || !state) return;
    window.clearTimeout(saveTimer);
    flushSave({ keepalive: true });
  });
  loadState();
})();
