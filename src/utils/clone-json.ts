// why: Legend State hands out its live objects; a copy of plain JSON data is the only safe thing to give a component.
export const cloneJson = <T>(value: T): T => {
  const copy: T = JSON.parse(JSON.stringify(value));
  return copy;
};
