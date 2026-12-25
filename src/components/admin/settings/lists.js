export const moveItem = (list, from, to) => { const next = [...list]; next.splice(to, 0, ...next.splice(from, 1)); return next; };
export const swapItem = (list, i, value) => list.map((x, k) => (k === i ? value : x));
