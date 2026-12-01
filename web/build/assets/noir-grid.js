// AL inventory panel. The release includes compiled React only; dependencies come from its bundle.
// All slots still use ox_inventory's original drag/drop, tooltip and context menu.
export function createInventoryGrid({ React, jsx, jsxs, Slot, WeightBar, useObserver, useBusy, totalWeight, locale, Items = {} }) {
  const PAGE_SIZE = 30;
  const kg = grams => {
    const value = grams / 1000;
    return `${value.toLocaleString(undefined, { minimumFractionDigits: value < 100 ? 1 : 0, maximumFractionDigits: value < 100 ? 1 : 0 })}kg`;
  };
  const labelOf = item => String(item.metadata?.label || Items[item.name]?.label || item.name || '').toLowerCase();
  const icon = (d, extra = {}) => jsx('svg', { className: 'al-ico', viewBox: '0 0 24 24', 'aria-hidden': 'true', ...extra,
    children: d.map((path, i) => jsx('path', { d: path }, i)) });

  return function InventoryGrid({ inventory, playerHotbar = false }) {
    const weight = React.useMemo(() => inventory.maxWeight !== undefined
      ? Math.floor(totalWeight(inventory.items) * 1000) / 1000 : 0,
    [inventory.maxWeight, inventory.items]);
    const [page, setPage] = React.useState(0);
    const [query, setQuery] = React.useState('');
    const grid = React.useRef(null);
    const { ref: observe, entry } = useObserver({ threshold: 0.5 });
    const busy = useBusy();
    const search = query.trim().toLowerCase();
    // Searching only hides slots; every slot keeps its original slot ID for drag and drop.
    const items = search ? inventory.items.filter(item => item.name && labelOf(item).includes(search)) : inventory.items;
    const visible = items.slice(0, (page + 1) * PAGE_SIZE);
    const filled = inventory.items.filter(item => item.name).length;
    const load = inventory.maxWeight > 0 ? weight / inventory.maxWeight : 0;
    const level = load >= 1 ? ' is-full' : load >= .8 ? ' is-heavy' : '';
    React.useEffect(() => {
      setPage(0); setQuery('');
      if (grid.current) grid.current.scrollTop = 0;
    }, [inventory.id, inventory.type]);
    React.useEffect(() => {
      setPage(0);
      if (grid.current) grid.current.scrollTop = 0;
    }, [search]);
    React.useEffect(() => {
      if (entry?.isIntersecting && visible.length < items.length) setPage(value => value + 1);
    }, [entry]);
    const slot = (item, ref = null) => jsx(Slot, {
      item, ref, inventoryType: inventory.type,
      inventoryGroups: inventory.groups, inventoryId: inventory.id,
    }, `${inventory.type}-${inventory.id}-${item.slot}`);

    return jsxs('section', {
      className: `inventory-column inventory-panel${playerHotbar ? ' inventory-column-player' : ' inventory-column-other'}${level}${search ? ' is-searching' : ''}`,
      'data-inventory-id': inventory.id,
      'aria-label': inventory.label,
      style: { pointerEvents: busy ? 'none' : 'auto' },
      children: [
        jsxs('header', { className: 'inventory-heading', children: [
          jsxs('div', { className: 'inventory-title', children: [
            jsx('p', { className: 'inventory-title-main', children: inventory.label }),
            jsx('span', { className: 'inventory-title-sub', children: `${filled}/${inventory.slots ?? inventory.items.length}` }),
          ] }),
          inventory.maxWeight > 0 && jsxs('div', { className: 'inventory-weight', title: `${Math.round(weight / inventory.maxWeight * 100)}%`, children: [
            icon(['M12 3v18', 'M5 7h14', 'M5 7l-3 7a3 3 0 0 0 6 0z', 'M19 7l-3 7a3 3 0 0 0 6 0z', 'M8 21h8']),
            jsxs('p', { children: [
              jsx('span', { className: 'inventory-current-weight', children: kg(weight) }),
              `/${kg(inventory.maxWeight)}`,
            ] }),
          ] }),
        ] }),
        jsxs('label', { className: 'inventory-search', children: [
          jsx('input', {
            type: 'text', value: query, spellCheck: false,
            placeholder: locale.ui_search || 'Search...',
            'aria-label': locale.ui_search || 'Search',
            onChange: event => setQuery(event.target.value),
            onKeyDown: event => { if (event.key === 'Escape' && query) { event.stopPropagation(); setQuery(''); } },
          }),
          icon(['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4']),
        ] }),
        inventory.maxWeight > 0 && jsx(WeightBar, { percent: weight / inventory.maxWeight * 100 }),
        jsxs('div', { className: 'inventory-grid-container', ref: grid, children: [
          ...visible.map((item, index) => slot(item,
            index === visible.length - 1 && visible.length < items.length ? observe : null)),
          search && visible.length === 0 && jsx('p', { className: 'inventory-empty-search', children: locale.ui_no_results || 'No results' }, 'empty'),
        ] }),
      ],
    });
  };
}
