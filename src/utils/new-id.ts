const HEX = 16;
const VERSION_BITS = 0x3;
const VARIANT = 0x8;

// why: Hermes may lack crypto.randomUUID, and an id only has to be unique on this phone.
export const newId = (): string =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, char => {
    const digit = Math.floor(Math.random() * HEX);
    return (char === "x" ? digit : (digit & VERSION_BITS) | VARIANT).toString(HEX);
  });
