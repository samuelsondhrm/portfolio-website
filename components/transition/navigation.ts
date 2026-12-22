/** How the visitor reached the current page. */
type Arrival = "load" | "push" | "pop";

let arrival: Arrival = "load";

export const setArrival = (next: Arrival) => {
  arrival = next;
};

/** Back and forward restore a page the visitor has seen: skip its entrances. */
export const arrivedByHistory = () => arrival === "pop";
export const arrivedByLink = () => arrival === "push";
