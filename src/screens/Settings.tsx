import { ThemeToggle } from '../components/ThemeToggle';
import { useRef, useState } from 'react';
import { TextField } from '../components/Fields';
import { Sheet } from '../components/Sheet';
import { CategoryIcon } from '../components/Visuals';
import { CATEGORY_ICONS, TONES } from '../lib/catalog';
import { transactionsCsv } from '../lib/csv';
import { endOfMonth, startOfMonth } from '../lib/dates';
import { saveTextFile } from '../lib/files';
import { Icon } from '../lib/icons';
import { actions } from '../lib/store';
import { showToast } from '../lib/toast';
import type { AppData, Category, Kind, ThemeSetting, Tone } from '../lib/types';

export function Settings({ data, today }: { data: AppData; today: string }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [paste, setPaste] = useState<string | null>(null);
  const [fallback, setFallback] = useState<{ name: string; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [editing, setEditing] = useState<Category | 'new-expense' | 'new-income' | null>(null);

  const save = async (name: string, text: string, mime: string) => {
    if (!(await saveTextFile(name, text, mime))) setFallback({ name, text });
  };

  const exportCsv = (scope: 'month' | 'all') => {
    const csv = scope === 'month' ? transactionsCsv(data, startOfMonth(today), endOfMonth(today)) : transactionsCsv(data);
    save(scope === 'month' ? `home-budget-${today.slice(0, 7)}.csv` : `home-budget-all-${today}.csv`, csv, 'text/csv');
  };

  const restore = (text: string) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      showToast('That is not a valid backup. Nothing was changed.');
      return;
    }
    const looksRight = typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as { transactions?: unknown }).transactions);
    if (!looksRight) {
      showToast('That is not a Home Budget backup. Nothing was changed.');
      return;
    }
    actions.importData(parsed);
    setPaste(null);
    showToast('Backup restored.');
  };

  const themes: [ThemeSetting, string, string][] = [
    ['system', 'Phone', 'phoneSystem'],
    ['light', 'Light', 'sun'],
    ['dark', 'Dark', 'moon'],
  ];

  const catList = (kind: Kind) => (
    <ul className="cat-manage">
      {data.categories
        .filter((c) => c.kind === kind)
        .map((c) => (
          <li key={c.id} className={c.hidden ? 'hidden-cat' : ''}>
            <button type="button" className="row" onClick={() => setEditing(c)}>
              <CategoryIcon category={c} size="sm" />
              <span className="grow">
                <span className="row-title">{c.name}</span>
                {c.hidden && <span className="row-sub">Hidden</span>}
              </span>
              <Icon name="right" size={18} />
            </button>
          </li>
        ))}
    </ul>
  );

  return (
    <div className="screen">
      <header className="top">
        <h1>Settings</h1>
        <ThemeToggle setting={data.settings.theme} />
      </header>

      <section className="card">
        <h2 className="card-title">Appearance</h2>
        <div className="segmented wide" role="group" aria-label="Theme">
          {themes.map(([value, label, icon]) => (
            <button key={value} type="button" aria-pressed={data.settings.theme === value} onClick={() => actions.updateSettings({ theme: value })}>
              <Icon name={icon} size={18} /> {label}
            </button>
          ))}
        </div>
        <p className="field-hint">Phone follows your phone’s light or dark setting.</p>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Spending categories</h2>
          <button type="button" className="link-btn" onClick={() => setEditing('new-expense')}>
            Add
          </button>
        </div>
        {catList('expense')}
        <div className="card-head spaced">
          <h2>Income categories</h2>
          <button type="button" className="link-btn" onClick={() => setEditing('new-income')}>
            Add
          </button>
        </div>
        {catList('income')}
      </section>

      <section className="card">
        <h2 className="card-title">Export to a spreadsheet</h2>
        <p className="field-hint">A CSV file opens in Excel, Google Sheets and Numbers. Spending is negative, so a SUM gives what is left.</p>
        <div className="button-pair">
          <button type="button" className="btn btn-secondary" onClick={() => exportCsv('month')}>
            <Icon name="download" size={18} /> This month
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => exportCsv('all')}>
            <Icon name="download" size={18} /> Everything
          </button>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">Backup</h2>
        <p className="field-hint">Your data stays on this device. Save a backup now and then, and use it to move to a new phone.</p>
        <div className="button-pair">
          <button type="button" className="btn btn-secondary" onClick={() => save(`home-budget-backup-${today}.json`, JSON.stringify(data, null, 2), 'application/json')}>
            <Icon name="download" size={18} /> Save backup
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => fileInput.current?.click()}>
            <Icon name="upload" size={18} /> Restore
          </button>
        </div>
        <button type="button" className="link-btn" onClick={() => setPaste('')}>
          Paste a backup instead
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) restore(await file.text());
          }}
        />
      </section>

      <section className="card">
        <h2 className="card-title">Start over</h2>
        {confirmReset ? (
          <>
            <p className="field-hint">This deletes every entry, regular payment, budget and your own categories on this device. It cannot be undone.</p>
            <div className="button-pair">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(false)}>
                Keep my data
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  actions.resetAll();
                  setConfirmReset(false);
                  showToast('Everything was deleted.');
                }}
              >
                Delete everything
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn btn-ghost danger" onClick={() => setConfirmReset(true)}>
            <Icon name="trash" size={18} /> Delete all data
          </button>
        )}
      </section>

      <p className="version">Home Budget {__APP_VERSION__} · prices in GBP</p>

      {paste !== null && (
        <Sheet title="Paste a backup" onClose={() => setPaste(null)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              restore(paste);
            }}
          >
            <label className="field-label" htmlFor="paste-box">
              Backup text
            </label>
            <textarea id="paste-box" className="text-input tall" value={paste} onChange={(e) => setPaste(e.target.value)} />
            <p className="field-hint">Restoring replaces everything in the app with the backup.</p>
            <button type="submit" className="btn btn-primary block" disabled={!paste.trim()}>
              Restore
            </button>
          </form>
        </Sheet>
      )}

      {fallback && (
        <Sheet title="Copy your file" onClose={() => setFallback(null)}>
          <p className="field-hint">The file could not be saved here. Copy the text and paste it into a note or email.</p>
          <textarea className="text-input tall" readOnly value={fallback.text} aria-label={fallback.name} />
          <button
            type="button"
            className="btn btn-primary block"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(fallback.text);
                showToast('Copied.');
              } catch {
                showToast('Could not copy. Select the text and copy it by hand.');
              }
            }}
          >
            <Icon name="copy" size={18} /> Copy
          </button>
        </Sheet>
      )}

      {editing && <CategorySheet category={typeof editing === 'string' ? undefined : editing} kind={editing === 'new-income' ? 'income' : 'expense'} onClose={() => setEditing(null)} />}
    </div>
  );
}

function CategorySheet({ category, kind, onClose }: { category?: Category; kind: Kind; onClose: () => void }) {
  const [name, setName] = useState(category?.name ?? '');
  const [icon, setIcon] = useState(category?.icon ?? 'dots');
  const [tone, setTone] = useState<Tone>(category?.tone ?? 'grey');
  const [tried, setTried] = useState(false);

  const save = () => {
    setTried(true);
    if (!name.trim()) return;
    if (category) actions.updateCategory(category.id, { name, icon, tone });
    else actions.addCategory({ name, icon, tone, kind });
    onClose();
  };

  return (
    <Sheet title={category ? 'Edit category' : kind === 'expense' ? 'New spending category' : 'New income category'} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="service-head">
          <CategoryIcon category={{ icon, tone }} size="lg" />
          <div className="row-title">{name.trim() || 'Category'}</div>
        </div>
        <TextField label="Name" value={name} onChange={setName} maxLength={40} error={tried && !name.trim() ? 'Give it a name.' : null} />
        <div className="field">
          <span className="field-label">Icon</span>
          <div className="icon-grid" role="group" aria-label="Icon">
            {CATEGORY_ICONS.map((i) => (
              <button key={i} type="button" aria-pressed={icon === i} aria-label={i} onClick={() => setIcon(i)}>
                <Icon name={i} size={20} />
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field-label">Colour</span>
          <div className="tone-grid" role="group" aria-label="Colour">
            {TONES.map((t) => (
              <button key={t} type="button" className={`tone-dot tone-${t}`} aria-pressed={tone === t} aria-label={t} onClick={() => setTone(t)} />
            ))}
          </div>
        </div>
        {category && (
          <label className="switch-row">
            <span>
              <span className="row-title">Show when adding</span>
              <span className="row-sub">Hidden categories keep their past entries.</span>
            </span>
            <input type="checkbox" className="switch" checked={!category.hidden} onChange={(e) => (actions.updateCategory(category.id, { hidden: !e.target.checked }), onClose())} />
          </label>
        )}
        <div className="form-actions">
          {category && !category.builtIn && (
            <button
              type="button"
              className="btn btn-ghost danger"
              onClick={() => {
                actions.deleteCategory(category.id);
                showToast(`${category.name} deleted. Its entries moved to Other.`);
                onClose();
              }}
            >
              <Icon name="trash" size={18} /> Delete
            </button>
          )}
          <button type="submit" className="btn btn-primary grow">
            {category ? 'Save' : 'Add category'}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
