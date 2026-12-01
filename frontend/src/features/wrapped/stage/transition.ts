/** A running scene change: `update` is driven from progress 0 to 1, `finish` leaves only the new scene on the stage. */
export type Transition = { update: (progress: number) => void; finish: () => void };
