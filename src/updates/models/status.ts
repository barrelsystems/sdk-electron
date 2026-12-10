import type { UpdateFailure } from "./failure.js";
import type { UpdateState } from "./state.js";

/** Complete local update status; idle and absent error before asynchronous initialization. */
export interface Status {
  state: UpdateState;
  lastError: UpdateFailure | undefined;
}

/** Returned by `subscribe` -- call `remove()` to stop receiving events. */
export interface Subscription {
  remove(): void;
}
