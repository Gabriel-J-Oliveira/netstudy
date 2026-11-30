/* Avaliação determinística e compatibilidade local, restritas ao checkpoint de Spanning Tree. */
(() => {
  "use strict";
  const same = (left, right) => {
    if (Array.isArray(left) && Array.isArray(right)) return left.length === right.length && [...left].sort().every((value, index) => value === [...right].sort()[index]);
    if (left && right && typeof left === "object" && typeof right === "object" && !Array.isArray(left) && !Array.isArray(right)) {
      const leftKeys = Object.keys(left).sort(), rightKeys = Object.keys(right).sort();
      return leftKeys.length === rightKeys.length && leftKeys.every((key, index) => key === rightKeys[index] && left[key] === right[key]);
    }
    return left === right;
  };
  const matches = (question, response) => {
    if (!question || response === undefined || response === null) return false;
    if (question.kind === "edge-choice") return typeof response === "string" && question.values.includes(response);
    if (question.kind === "ordering") return Array.isArray(response) && JSON.stringify(response) === JSON.stringify(question.solution);
    if (["field-match", "role-match", "state-match", "vlan-match", "ticket-match"].includes(question.kind)) {
      if (!response || typeof response !== "object" || Array.isArray(response)) return false;
      const expectedIds = question.rows.map((row) => row.id).sort();
      return same(Object.keys(response).sort(), expectedIds) && same(response, question.solution);
    }
    if (question.kind === "multi-select") return Array.isArray(response) && same(response, question.solution);
    if (["switch-choice", "path-choice"].includes(question.kind)) return typeof response === "string" && response === (question.solution || question.correctValue || question.values[question.correct]);
    return Number.isInteger(response) && response === question.correct;
  };
  const sanitizeResponse = (question, response) => {
    if (response === undefined || response === null) return null;
    if (question.kind === "ordering") return Array.isArray(response) && response.length <= question.items.length && response.every((id) => question.items.some((item) => item.id === id)) ? response : null;
    if (question.kind === "multi-select") return Array.isArray(response) && response.length <= question.values.length && response.every((value) => question.values.includes(value)) ? response : null;
    if (["field-match", "role-match", "state-match", "vlan-match", "ticket-match"].includes(question.kind)) {
      if (!response || typeof response !== "object" || Array.isArray(response)) return null;
      const rows = question.rows.map((row) => row.id);
      const keys = Object.keys(response);
      if (keys.length > rows.length || keys.some((key) => !rows.includes(key) || !question.choices.includes(response[key]))) return null;
      return response;
    }
    if (["edge-choice", "switch-choice", "path-choice"].includes(question.kind)) return typeof response === "string" && question.values.includes(response) ? response : null;
    return Number.isInteger(response) && response >= 0 && response < question.options.length ? response : null;
  };
  const restore = (saved, questions) => {
    const result = { index: 0, completed: false, responses: [], missedConcepts: [], incorrectAttempts: [] };
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return result;
    result.responses = questions.map((question, index) => sanitizeResponse(question, Array.isArray(saved.responses) ? saved.responses[index] : null));
    const concepts = questions.map((question) => question.concept).filter(Boolean);
    if (Array.isArray(saved.missedConcepts)) result.missedConcepts = [...new Set(saved.missedConcepts.filter((item) => concepts.includes(item)))];
    result.incorrectAttempts = questions.map((_, index) => Number.isInteger(saved.incorrectAttempts?.[index]) && saved.incorrectAttempts[index] >= 0 ? saved.incorrectAttempts[index] : 0);
    const firstPending = questions.findIndex((question, index) => !matches(question, result.responses[index]));
    result.completed = saved.completed === true && firstPending === -1;
    // Recompute the cursor from verified answers. A stale cursor must never skip
    // an unanswered question or strand the learner on the final question.
    result.index = firstPending === -1 ? Math.max(0, questions.length - 1) : firstPending;
    return result;
  };
  const migrateLegacy = (saved, questions) => {
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return { ...restore(null, questions), legacyCompleted: false };
    const restored = restore({ completed: false, responses: saved.responses, missedConcepts: saved.missedConcepts, incorrectAttempts: saved.incorrectAttempts }, questions);
    return { ...restored, legacyCompleted: saved.completed === true };
  };
  const api = Object.freeze({ matches, restore, migrateLegacy });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.NetStudySpanningTreeCheckpoint = api;
})();
