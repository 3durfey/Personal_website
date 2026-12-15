import { useEffect, useRef, useState } from 'react';

const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';

export default function CommandPalette({ destinations }) {
  const dialog = useRef(null);
  const list = useRef(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = destinations.filter(({ title, tags = [] }) => {
    const text = [title, ...tags].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  const active = results[selected];

  function open() {
    dialog.current.showModal();
    list.current.scrollTop = 0;
  }

  useEffect(() => {
    function toggle(event) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (event.repeat) return;
      if (dialog.current.open) dialog.current.close();
      else open();
    }
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, []);

  useEffect(() => {
    if (dialog.current.open && active) {
      document.getElementById(`result-${active.id}`).scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }, [active, query]);

  function search(value) {
    setQuery(value);
    setSelected(0);
  }

  function jump({ id }) {
    dialog.current.close();
    window.location.hash = id;
    document.getElementById(id).focus({ preventScroll: true });
  }

  function navigate(event) {
    if (!active || event.nativeEvent.isComposing) return;
    if (event.key === 'Enter') jump(active);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setSelected((selected + step + results.length) % results.length);
    }
  }

  return <>
    <button className="palette-trigger" aria-label="Open command palette" aria-keyshortcuts="Control+k Meta+k"
      aria-haspopup="dialog" title={`Search sections and projects (${shortcut})`} onClick={open}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
      </svg>
      <kbd>{shortcut}</kbd>
    </button>
    <dialog className="palette" ref={dialog} aria-label="Command palette" onClose={() => search('')}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="palette-search">
        <span aria-hidden="true">&gt;</span>
        <input role="combobox" aria-label="Find a section, project or technology" placeholder="Find projects or tech…"
          spellCheck={false} autoCapitalize="off"
          aria-expanded="true" aria-controls="destinations" aria-autocomplete="list" autoComplete="off"
          aria-activedescendant={active && `result-${active.id}`} value={query}
          onChange={event => search(event.target.value)} onKeyDown={navigate} />
        <button aria-label="Close command palette" onClick={() => dialog.current.close()}>Esc</button>
      </div>
      <div ref={list} id="destinations" role="listbox" aria-label="Destinations">
        {results.map(item => (
          <div key={item.id} id={`result-${item.id}`} role="option" aria-selected={item === active}
            onMouseDown={event => event.preventDefault()} onClick={() => jump(item)}>
            <span aria-hidden="true">{item.tags ? '◇' : '#'}</span>
            <div>{item.title}{item.tags && <small>{item.tags.join(' · ')}</small>}</div>
          </div>
        ))}
      </div>
      {!active && <p role="status">No matches. Try “TinyOS” or “MySQL”.</p>}
    </dialog>
  </>;
}
