import { Cabinet, Hub, Exploded, Loupe, Relay, Stack, Padlock, Query, Branches, Terminal, Router, Patch, Phone, Laptop, Riffle, Drawer, Keyboard, Dish, Lockers, Vault, Plot, Format, Rebuild, Settle, Elevator, Turntable, Sieve, Plug, Basket } from '@lucasmarkes/hairline/react';

const figures = { cabinet: Cabinet, hub: Hub, exploded: Exploded, loupe: Loupe, relay: Relay, stack: Stack, padlock: Padlock, query: Query, branches: Branches, terminal: Terminal, router: Router, patch: Patch, phone: Phone, laptop: Laptop, riffle: Riffle, drawer: Drawer, keyboard: Keyboard, dish: Dish, lockers: Lockers, vault: Vault, plot: Plot, format: Format, rebuild: Rebuild, settle: Settle, elevator: Elevator, turntable: Turntable, sieve: Sieve, plug: Plug, basket: Basket };
export type VisualKind = keyof typeof figures;

export default function HairlineFigure({ kind, label, play }: { kind: VisualKind; label: string; play: boolean }) {
  const Figure = figures[kind];
  return <Figure label={label} play={play} intensity={0.65} />;
}
