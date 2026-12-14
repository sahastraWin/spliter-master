const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

/** For user-entered text placed inside email HTML. */
export const escapeHtml = (text = "") =>
  String(text).replace(/[&<>"]/g, (c) => ENTITIES[c]);
