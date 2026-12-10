/** Which tabs show in the phone tab bar and desktop sidebar, and in what order. */
export const TAB_IDS = ['learn', 'pot', 'portfolio', 'trade', 'games', 'mascot', 'profile'] as const;
export type TabId = (typeof TAB_IDS)[number];
/** These can be moved but never hidden. */
export const FIXED: readonly TabId[] = ['learn', 'mascot', 'profile'];
export interface Tabs {
  order: TabId[];
  hidden: TabId[];
}
/** New accounts start with the investing tabs hidden (the tour says where to turn them on). */
export const NEW_USER_TABS: Tabs = { order: [...TAB_IDS], hidden: ['portfolio', 'trade'] };

/** Every tab this user may arrange, in their order, with whether it shows. Saves without a choice get the default: all shown. Under-18s never get Trade. */
export function tabList(t: Tabs | undefined, adult: boolean): { id: TabId; shown: boolean }[] {
  const order = (t?.order ?? []).filter((id) => TAB_IDS.includes(id));
  for (const id of TAB_IDS) if (!order.includes(id)) order.push(id);
  return order.filter((id) => adult || id !== 'trade').map((id) => ({ id, shown: FIXED.includes(id) || !t?.hidden.includes(id) }));
}

const full = (t: Tabs | undefined): Tabs => ({ order: tabList(t, true).map((x) => x.id), hidden: [...(t?.hidden ?? [])] });

/** Swap a tab with its neighbour among the tabs this user can see in the list. */
export function moveTab(t: Tabs | undefined, id: TabId, dir: -1 | 1, adult: boolean): Tabs {
  const next = full(t);
  const list = tabList(next, adult).map((x) => x.id);
  const other = list[list.indexOf(id) + dir];
  if (!other) return next;
  const a = next.order.indexOf(id), b = next.order.indexOf(other);
  [next.order[a], next.order[b]] = [other, id];
  return next;
}

export function setShown(t: Tabs | undefined, id: TabId, shown: boolean): Tabs {
  const next = full(t);
  next.hidden = next.hidden.filter((h) => h !== id);
  if (!shown && !FIXED.includes(id)) next.hidden.push(id);
  return next;
}
