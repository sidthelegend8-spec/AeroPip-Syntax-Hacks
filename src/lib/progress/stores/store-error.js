export class StoreError extends Error {
  /** @param {"storage-full" | "write-failed" | "auth" | "network" | "read-failed"} code */
  constructor(code, message) {
    super(message);
    this.name = "StoreError";
    this.code = code;
  }
}
