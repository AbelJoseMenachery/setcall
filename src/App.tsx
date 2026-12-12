import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  AlertCircle,
  CalendarDays,
  Clapperboard,
  Clock3,
  ClipboardList,
  Film,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { ActiveTab, CastMember, SaveStatus, Scene, Shoot } from './types';
import {
  createEmptyShoot,
  createId,
  formatDate,
  formatTime,
  loadShoot,
  missingShootDetails,
  saveShoot,
  sortCast,
  sortScenes,
} from './utils';

type SceneDraft = Omit<Scene, 'id'>;
type CastDraft = Omit<CastMember, 'id'>;

const EMPTY_SCENE: SceneDraft = { sceneNumber: '', description: '', time: '' };
const EMPTY_CAST: CastDraft = { name: '', character: '', callTime: '' };

function App() {
  const [shoot, setShoot] = useState<Shoot>(() => loadShoot());
  const [activeTab, setActiveTab] = useState<ActiveTab>('details');
  const [sceneDraft, setSceneDraft] = useState<SceneDraft>(EMPTY_SCENE);
  const [castDraft, setCastDraft] = useState<CastDraft>(EMPTY_CAST);
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [editingCastId, setEditingCastId] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState('');
  const [sceneError, setSceneError] = useState('');
  const [castError, setCastError] = useState('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Save the complete shoot whenever its state changes.
  useEffect(() => {
    try {
      saveShoot(shoot);
      setSaveStatus('saved');
    } catch {
      setSaveStatus('unavailable');
    }
  }, [shoot]);

  // These are derived views. The source arrays in shoot are never sorted in place.
  const sortedScenes = sortScenes(shoot.scenes);
  const sortedCast = sortCast(shoot.cast);
  const missingDetails = missingShootDetails(shoot);

  function updateShoot<K extends keyof Shoot>(key: K, value: Shoot[K]) {
    setShoot((current) => ({ ...current, [key]: value }));
    if (detailsError) setDetailsError('');
  }

  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = missingShootDetails(shoot);
    if (missing.length > 0) {
      setDetailsError(`Please add the ${missing.join(', ')} before continuing.`);
      return;
    }
    setDetailsError('');
    setActiveTab('scenes');
  }

  function submitScene(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextScene = {
      sceneNumber: sceneDraft.sceneNumber.trim(),
      description: sceneDraft.description.trim(),
      time: sceneDraft.time,
    };

    if (!nextScene.sceneNumber || !nextScene.description || !nextScene.time) {
      setSceneError('Complete the scene number, description and scheduled time.');
      return;
    }

    if (editingSceneId) {
      setShoot((current) => ({
        ...current,
        scenes: current.scenes.map((scene) =>
          scene.id === editingSceneId ? { ...nextScene, id: editingSceneId } : scene,
        ),
      }));
    } else {
      setShoot((current) => ({
        ...current,
        scenes: [...current.scenes, { ...nextScene, id: createId() }],
      }));
    }

    setSceneDraft(EMPTY_SCENE);
    setEditingSceneId(null);
    setSceneError('');
  }

  function editScene(scene: Scene) {
    setSceneDraft({
      sceneNumber: scene.sceneNumber,
      description: scene.description,
      time: scene.time,
    });
    setEditingSceneId(scene.id);
    setSceneError('');
    setActiveTab('scenes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelSceneEdit() {
    setSceneDraft(EMPTY_SCENE);
    setEditingSceneId(null);
    setSceneError('');
  }

  function deleteScene(scene: Scene) {
    const confirmed = window.confirm(`Delete scene ${scene.sceneNumber}?`);
    if (!confirmed) return;

    setShoot((current) => ({
      ...current,
      scenes: current.scenes.filter((item) => item.id !== scene.id),
    }));
    if (editingSceneId === scene.id) cancelSceneEdit();
  }

  function submitCast(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextPerson = {
      name: castDraft.name.trim(),
      character: castDraft.character.trim(),
      callTime: castDraft.callTime,
    };

    if (!nextPerson.name || !nextPerson.character || !nextPerson.callTime) {
      setCastError('Complete the cast member name, character and individual call time.');
      return;
    }

    if (editingCastId) {
      setShoot((current) => ({
        ...current,
        cast: current.cast.map((person) =>
          person.id === editingCastId ? { ...nextPerson, id: editingCastId } : person,
        ),
      }));
    } else {
      setShoot((current) => ({
        ...current,
        cast: [...current.cast, { ...nextPerson, id: createId() }],
      }));
    }

    setCastDraft(EMPTY_CAST);
    setEditingCastId(null);
    setCastError('');
  }

  function editCast(person: CastMember) {
    setCastDraft({
      name: person.name,
      character: person.character,
      callTime: person.callTime,
    });
    setEditingCastId(person.id);
    setCastError('');
    setActiveTab('cast');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelCastEdit() {
    setCastDraft(EMPTY_CAST);
    setEditingCastId(null);
    setCastError('');
  }

  function deleteCast(person: CastMember) {
    const confirmed = window.confirm(`Remove ${person.name} from this call sheet?`);
    if (!confirmed) return;

    setShoot((current) => ({
      ...current,
      cast: current.cast.filter((item) => item.id !== person.id),
    }));
    if (editingCastId === person.id) cancelCastEdit();
  }

  function resetShoot() {
    setShoot(createEmptyShoot());
    cancelSceneEdit();
    cancelCastEdit();
    setDetailsError('');
    setShowResetConfirm(false);
    setActiveTab('details');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#top" aria-label="SetCall home">
            <span className="brand-mark"><Clapperboard size={18} strokeWidth={2.2} /></span>
            <span>setcall<span className="brand-period">.</span></span>
          </a>
          <div className="topbar-actions">
            <span className={`save-status ${saveStatus === 'unavailable' ? 'save-status-error' : ''}`} aria-live="polite">
              <span className="save-dot" />
              {saveStatus === 'saved' ? 'Saved in this browser' : 'Browser saving unavailable'}
            </span>
            <button className="button button-quiet button-small" type="button" onClick={() => setShowResetConfirm(true)}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="main-layout">
        <section className="intro">
          <p className="eyebrow">A SIMPLE FILM PRODUCTION TOOL</p>
          <h1>Make the day run<br /><span>like clockwork.</span></h1>
          <p className="intro-copy">
            Put the shoot details, scene schedule and cast call times in one clear place.
            Build a call sheet your crew can read at a glance.
          </p>
        </section>

        <nav className="tabs" aria-label="Call sheet sections">
          <TabButton active={activeTab === 'details'} onClick={() => setActiveTab('details')} icon={<ClipboardList size={16} />} label="Shoot details" />
          <TabButton active={activeTab === 'scenes'} onClick={() => setActiveTab('scenes')} icon={<Film size={16} />} label="Scenes" count={shoot.scenes.length} />
          <TabButton active={activeTab === 'cast'} onClick={() => setActiveTab('cast')} icon={<Users size={16} />} label="Cast" count={shoot.cast.length} />
          <TabButton active={activeTab === 'preview'} onClick={() => setActiveTab('preview')} icon={<Clapperboard size={16} />} label="Call sheet" />
        </nav>

        {activeTab === 'details' && (
          <section className="panel">
            <SectionHeading number="01" title="Shoot details" description="Start with the essentials for this shoot day." />
            <form onSubmit={submitDetails} noValidate>
              <div className="form-grid">
                <Field label="Production name" hint="Optional" htmlFor="production-name">
                  <input
                    id="production-name"
                    value={shoot.productionName}
                    onChange={(event) => updateShoot('productionName', event.target.value)}
                    placeholder="e.g. The Last Journey"
                    autoComplete="organization"
                  />
                </Field>
                <Field label="Shoot date" required htmlFor="shoot-date">
                  <div className="input-with-icon">
                    <CalendarDays size={16} aria-hidden="true" />
                    <input id="shoot-date" type="date" required value={shoot.date} onChange={(event) => updateShoot('date', event.target.value)} />
                  </div>
                </Field>
                <Field label="Location" required htmlFor="shoot-location">
                  <div className="input-with-icon">
                    <MapPin size={16} aria-hidden="true" />
                    <input id="shoot-location" required value={shoot.location} onChange={(event) => updateShoot('location', event.target.value)} placeholder="e.g. Fort Kochi, Kerala" />
                  </div>
                </Field>
                <Field label="General call time" required hint="When the crew should arrive" htmlFor="general-call-time">
                  <div className="input-with-icon">
                    <Clock3 size={16} aria-hidden="true" />
                    <input id="general-call-time" type="time" required value={shoot.generalCallTime} onChange={(event) => updateShoot('generalCallTime', event.target.value)} />
                  </div>
                </Field>
              </div>
              {detailsError && <ErrorMessage message={detailsError} />}
              <div className="panel-footer">
                <p className="helper-text">Your changes save automatically in this browser.</p>
                <button className="button button-primary" type="submit">Continue to scenes <span aria-hidden="true">→</span></button>
              </div>
            </form>
          </section>
        )}

        {activeTab === 'scenes' && (
          <section className="panel">
            <SectionHeading number="02" title="Scene schedule" description="Add each scene planned for this shoot day. The list is sorted by scheduled time." />
            <form className="entry-form" onSubmit={submitScene}>
              <div className="form-grid scene-grid">
                <Field label="Scene number" required htmlFor="scene-number">
                  <input id="scene-number" required value={sceneDraft.sceneNumber} onChange={(event) => setSceneDraft((draft) => ({ ...draft, sceneNumber: event.target.value }))} placeholder="e.g. 01 or 02A" />
                </Field>
                <Field label="Scheduled time" required htmlFor="scene-time">
                  <input id="scene-time" type="time" required value={sceneDraft.time} onChange={(event) => setSceneDraft((draft) => ({ ...draft, time: event.target.value }))} />
                </Field>
                <Field label="Short description" required htmlFor="scene-description" className="field-wide">
                  <input id="scene-description" required value={sceneDraft.description} onChange={(event) => setSceneDraft((draft) => ({ ...draft, description: event.target.value }))} placeholder="What happens in this scene?" />
                </Field>
              </div>
              {sceneError && <ErrorMessage message={sceneError} />}
              <div className="form-actions">
                {editingSceneId && <button className="button button-quiet" type="button" onClick={cancelSceneEdit}><X size={15} /> Cancel edit</button>}
                <button className="button button-primary" type="submit"><Plus size={16} /> {editingSceneId ? 'Save changes' : 'Add scene'}</button>
              </div>
            </form>

            <ListHeading title="YOUR SCENES" count={shoot.scenes.length} itemSingular="scene" itemPlural="scenes" />
            {sortedScenes.length === 0 ? (
              <EmptyState icon={<Film size={19} />} title="No scenes yet" description="Add the first scene using the form above." />
            ) : (
              <div className="data-list">
                {sortedScenes.map((scene, index) => (
                  <div className="data-row" key={scene.id}>
                    <span className="row-index">{String(index + 1).padStart(2, '0')}</span>
                    <div className="row-main"><strong>Scene {scene.sceneNumber}</strong><span>{scene.description}</span></div>
                    <span className="row-time">{formatTime(scene.time)}</span>
                    <RowActions label={`scene ${scene.sceneNumber}`} onEdit={() => editScene(scene)} onDelete={() => deleteScene(scene)} />
                  </div>
                ))}
              </div>
            )}
            <div className="panel-footer panel-footer-split">
              <button className="button button-quiet" type="button" onClick={() => setActiveTab('details')}>← Back</button>
              <button className="button button-primary" type="button" onClick={() => setActiveTab('cast')}>Continue to cast <span aria-hidden="true">→</span></button>
            </div>
          </section>
        )}

        {activeTab === 'cast' && (
          <section className="panel">
            <SectionHeading number="03" title="Cast & call times" description="Add each cast member and their individual arrival time." />
            <form className="entry-form" onSubmit={submitCast}>
              <div className="form-grid cast-grid">
                <Field label="Cast member name" required htmlFor="cast-name">
                  <input id="cast-name" required value={castDraft.name} onChange={(event) => setCastDraft((draft) => ({ ...draft, name: event.target.value }))} placeholder="e.g. Arjun Menon" />
                </Field>
                <Field label="Character" required htmlFor="cast-character">
                  <input id="cast-character" required value={castDraft.character} onChange={(event) => setCastDraft((draft) => ({ ...draft, character: event.target.value }))} placeholder="e.g. Rahul" />
                </Field>
                <Field label="Individual call time" required htmlFor="cast-call-time">
                  <input id="cast-call-time" type="time" required value={castDraft.callTime} onChange={(event) => setCastDraft((draft) => ({ ...draft, callTime: event.target.value }))} />
                </Field>
              </div>
              {castError && <ErrorMessage message={castError} />}
              <div className="form-actions">
                {editingCastId && <button className="button button-quiet" type="button" onClick={cancelCastEdit}><X size={15} /> Cancel edit</button>}
                <button className="button button-primary" type="submit"><Plus size={16} /> {editingCastId ? 'Save changes' : 'Add cast member'}</button>
              </div>
            </form>

            <ListHeading title="YOUR CAST" count={shoot.cast.length} itemSingular="person" itemPlural="people" />
            {sortedCast.length === 0 ? (
              <EmptyState icon={<Users size={19} />} title="No cast members yet" description="Add the first cast member using the form above." />
            ) : (
              <div className="data-list">
                {sortedCast.map((person) => (
                  <div className="data-row" key={person.id}>
                    <span className="avatar" aria-hidden="true">{person.name.trim().charAt(0).toUpperCase()}</span>
                    <div className="row-main"><strong>{person.name}</strong><span>{person.character}</span></div>
                    <span className="row-time">{formatTime(person.callTime)}</span>
                    <RowActions label={person.name} onEdit={() => editCast(person)} onDelete={() => deleteCast(person)} />
                  </div>
                ))}
              </div>
            )}
            <div className="panel-footer panel-footer-split">
              <button className="button button-quiet" type="button" onClick={() => setActiveTab('scenes')}>← Back</button>
              <button className="button button-primary" type="button" onClick={() => setActiveTab('preview')}>View call sheet <span aria-hidden="true">→</span></button>
            </div>
          </section>
        )}

        {activeTab === 'preview' && (
          <section className="preview-section">
            <div className="preview-heading">
              <div>
                <p className="eyebrow">YOUR FINISHED SHOOT DAY</p>
                <h2>Call sheet preview</h2>
              </div>
              <button className="button button-quiet button-small" type="button" onClick={() => setActiveTab('details')}><Pencil size={14} /> Edit details</button>
            </div>

            {missingDetails.length > 0 && (
              <div className="notice" role="status">
                <AlertCircle size={17} />
                <span>To complete this call sheet, add the {missingDetails.join(', ')}.</span>
                <button type="button" onClick={() => setActiveTab('details')}>Add details</button>
              </div>
            )}

            <CallSheetPreview shoot={shoot} scenes={sortedScenes} cast={sortedCast} />
            <div className="preview-footer">
              <span className="helper-text">This preview updates as you edit your shoot details, scenes or cast.</span>
              <button className="button button-primary" type="button" onClick={() => setActiveTab('details')}>Back to editor</button>
            </div>
          </section>
        )}

        <footer className="app-footer">
          <span>SETCALL<span className="brand-period">.</span> MADE FOR THE PEOPLE BEHIND THE SCENES.</span>
          <span>Drafts are saved only in this browser.</span>
        </footer>
      </main>

      {showResetConfirm && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowResetConfirm(false); }}>
          <div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title" aria-describedby="reset-description">
            <span className="modal-icon"><RotateCcw size={19} /></span>
            <h2 id="reset-title">Start a fresh call sheet?</h2>
            <p id="reset-description">This clears the shoot details, scenes and cast saved in this browser. This cannot be undone.</p>
            <div className="modal-actions">
              <button className="button button-quiet" type="button" onClick={() => setShowResetConfirm(false)}>Keep editing</button>
              <button className="button button-danger" type="button" onClick={resetShoot}>Reset call sheet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({ active, onClick, icon, label, count }: { active: boolean; onClick: () => void; icon: ReactNode; label: string; count?: number }) {
  return (
    <button className={`tab ${active ? 'tab-active' : ''}`} type="button" onClick={onClick} aria-current={active ? 'page' : undefined}>
      {icon}<span>{label}</span>{typeof count === 'number' && count > 0 && <span className="tab-count">{count}</span>}
    </button>
  );
}

function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="section-heading">
      <span className="section-number">{number}</span>
      <div><h2>{title}</h2><p>{description}</p></div>
    </div>
  );
}

function Field({ label, required, hint, htmlFor, className = '', children }: { label: string; required?: boolean; hint?: string; htmlFor: string; className?: string; children: ReactNode }) {
  return (
    <div className={`field ${className}`}>
      <label className="field-label" htmlFor={htmlFor}>
        {label}{required && <span className="required"> *</span>}{hint && <small>{hint}</small>}
      </label>
      {children}
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return <p className="form-error" role="alert"><AlertCircle size={14} />{message}</p>;
}

function ListHeading({ title, count, itemSingular, itemPlural }: { title: string; count: number; itemSingular: string; itemPlural: string }) {
  return <div className="list-heading"><span>{title}</span><span>{count} {count === 1 ? itemSingular : itemPlural}</span></div>;
}

function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

function RowActions({ onEdit, onDelete, label }: { onEdit: () => void; onDelete: () => void; label: string }) {
  return (
    <div className="row-actions">
      <button type="button" aria-label={`Edit ${label}`} title={`Edit ${label}`} onClick={onEdit}><Pencil size={15} /></button>
      <button type="button" aria-label={`Delete ${label}`} title={`Delete ${label}`} onClick={onDelete}><Trash2 size={15} /></button>
    </div>
  );
}

function CallSheetPreview({ shoot, scenes, cast }: { shoot: Shoot; scenes: Scene[]; cast: CastMember[] }) {
  return (
    <article className="call-sheet" aria-label="Generated call sheet">
      <div className="sheet-topline"><span>PRODUCTION / DAILY CALL SHEET</span><span>SETCALL</span></div>
      <header className="sheet-title">
        <p className="sheet-kicker">DAILY PRODUCTION SCHEDULE</p>
        <h2>{shoot.productionName.trim() || 'Untitled production'}</h2>
        <p className="sheet-date">{formatDate(shoot.date)}</p>
      </header>

      <div className="sheet-facts">
        <Fact icon={<CalendarDays size={16} />} label="SHOOT DATE" value={shoot.date ? formatDate(shoot.date) : 'To be confirmed'} />
        <Fact icon={<MapPin size={16} />} label="LOCATION" value={shoot.location.trim() || 'To be confirmed'} />
        <Fact icon={<Clock3 size={16} />} label="GENERAL CALL" value={formatTime(shoot.generalCallTime)} />
      </div>

      <section className="sheet-section" aria-labelledby="scene-schedule-title">
        <div className="sheet-section-heading"><h3 id="scene-schedule-title">01 / Scene schedule</h3><span>{scenes.length} {scenes.length === 1 ? 'SCENE' : 'SCENES'}</span></div>
        {scenes.length === 0 ? (
          <p className="sheet-empty">No scenes have been added to this shoot day.</p>
        ) : (
          <div className="schedule-table">
            <div className="schedule-header scene-columns"><span>TIME</span><span>SCENE</span><span>DESCRIPTION</span></div>
            {scenes.map((scene) => (
              <div className="schedule-row scene-columns" key={scene.id}>
                <strong className="cell-time" data-label="Time">{formatTime(scene.time)}</strong>
                <strong className="cell-scene" data-label="Scene">{scene.sceneNumber}</strong>
                <span className="cell-description" data-label="Description">{scene.description}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="sheet-section" aria-labelledby="cast-call-title">
        <div className="sheet-section-heading"><h3 id="cast-call-title">02 / Cast call</h3><span>{cast.length} {cast.length === 1 ? 'CAST MEMBER' : 'CAST MEMBERS'}</span></div>
        {cast.length === 0 ? (
          <p className="sheet-empty">No cast members have been added to this shoot day.</p>
        ) : (
          <div className="schedule-table">
            <div className="schedule-header cast-columns"><span>CALL TIME</span><span>NAME</span><span>CHARACTER</span></div>
            {cast.map((person) => (
              <div className="schedule-row cast-columns" key={person.id}>
                <strong className="cell-time" data-label="Call time">{formatTime(person.callTime)}</strong>
                <strong className="cell-name" data-label="Name">{person.name}</strong>
                <span className="cell-character" data-label="Character">{person.character}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="sheet-footer"><span>PLEASE ARRIVE ON TIME. THANK YOU.</span><span>END OF CALL SHEET</span></footer>
    </article>
  );
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="fact">
      <span className="fact-icon" aria-hidden="true">{icon}</span>
      <div><span className="fact-label">{label}</span><strong>{value}</strong></div>
    </div>
  );
}

export default App;
