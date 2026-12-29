export class SectorManager {
  constructor() {
    this.active = null;
    this.unloadCount = 0;
  }

  load(id, create) {
    if (typeof id !== "string" || !id.trim()) throw new TypeError("Sector id is required");
    if (typeof create !== "function") throw new TypeError("Sector factory is required");
    if (this.active?.id === id) return this.active.sector;
    // A different sector may never coexist with the current one.
    this.unload();
    const sector = create();
    if (!sector || typeof sector.dispose !== "function") {
      throw new TypeError("A sector must provide dispose()");
    }
    this.active = { id, sector };
    return sector;
  }

  unload() {
    if (!this.active) return null;
    const { id, sector } = this.active;
    const audit = sector.dispose();
    this.active = null;
    this.unloadCount++;
    return { id, ...audit };
  }

  getStatus() {
    return {
      activeSectorId: this.active?.id ?? null,
      unloadCount: this.unloadCount
    };
  }
}
