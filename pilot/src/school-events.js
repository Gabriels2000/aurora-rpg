const DEFAULT_KEY = "aurora.schoolEvents.v1";
const clone = value => JSON.parse(JSON.stringify(value));
function initialState() {
  return { version: 1, activeEventId: null, events: {}, earnedTitles: [], completedAt: {} };
}
export function createSchoolEventEngine({ events = [], storage = globalThis.localStorage, key = DEFAULT_KEY } = {}) {
  const definitions = new Map(events.map(event => [event.id, event]));
  if (definitions.size !== events.length) throw new Error("School event IDs must be unique");
  const load = () => {
    try {
      const saved = storage?.getItem(key);
      return saved ? { ...initialState(), ...JSON.parse(saved) } : initialState();
    } catch { return initialState(); }
  };
  let state = load();
  const persist = () => storage?.setItem(key, JSON.stringify(state));
  const snapshot = () => clone(state);
  const getEvent = id => {
    const event = definitions.get(id);
    if (!event) throw new Error("Unknown school event: " + id);
    return event;
  };
  return Object.freeze({
    getState: snapshot,
    getEventList: () => clone(events),
    start(id) {
      const event = getEvent(id);
      const progress = state.events[id];
      if (progress?.status === "completed") return snapshot();
      state.events[id] = progress || { status: "active", completedObjectives: [], startedAt: Date.now() };
      state.activeEventId = id;
      persist();
      return snapshot();
    },
    completeObjective(eventId, objectiveId) {
      const event = getEvent(eventId);
      const progress = state.events[eventId];
      if (!progress || progress.status !== "active") throw new Error("Event must be active before completing objectives");
      if (!event.objectives.some(objective => objective.id === objectiveId)) throw new Error("Unknown objective: " + objectiveId);
      if (!progress.completedObjectives.includes(objectiveId)) progress.completedObjectives.push(objectiveId);
      persist();
      return snapshot();
    },
    finish(id) {
      const event = getEvent(id);
      const progress = state.events[id];
      if (!progress || progress.status !== "active") throw new Error("Event is not active");
      const missing = event.objectives.filter(objective => !progress.completedObjectives.includes(objective.id)).map(objective => objective.id);
      if (missing.length) throw new Error("Event objectives remain: " + missing.join(", "));
      progress.status = "completed";
      progress.completedAt = Date.now();
      state.completedAt[id] = progress.completedAt;
      if (event.completionTitle && !state.earnedTitles.includes(event.completionTitle)) state.earnedTitles.push(event.completionTitle);
      if (state.activeEventId === id) state.activeEventId = null;
      persist();
      return snapshot();
    }
  });
}
