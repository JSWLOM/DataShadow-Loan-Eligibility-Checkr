import { useEffect, useMemo, useState } from 'react';
import { FIELDS, routeAll, summarize, validateField } from './engine';

const SAMPLE = {
  name: 'Asha Verma', pan: 'ABCDE1234F', aadhaar: '2345 6789 0123', phone: '9876543210',
  email: 'asha.verma@example.com', dob: '2000-03-14', monthlyIncome: '70000', existingEmi: '12000',
  creditScore: '742', employer: 'Acme Pvt Ltd', employmentType: 'salaried', city: 'Jaipur',
  loanAmount: '500000', tenureMonths: '36',
};

const ACTION_LABEL = { LOCAL: 'Stays on device', DERIVE: 'Sent as a derived value', REMOTE: 'Sent as entered' };

function useOnlineStatus() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}

function Field({ def, value, onChange, decision }) {
  const error = validateField(def, value);
  const id = `f-${def.key}`;
  return (
    <div className="field">
      <label htmlFor={id}>
        {def.label}
        {!decision.empty && <span className={`dot ${decision.effective}`} title={`${decision.effective} sensitivity`} />}
      </label>
      {def.type === 'select' ? (
        <select id={id} value={value ?? ''} onChange={(e) => onChange(def.key, e.target.value)}>
          <option value="">Select</option>
          {def.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      ) : (
        <input
          id={id}
          type={def.type}
          value={value ?? ''}
          onChange={(e) => onChange(def.key, e.target.value)}
          autoComplete="off"
          aria-invalid={Boolean(error)}
        />
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

function Decision({ d }) {
  return (
    <li className={`decision ${d.action.toLowerCase()} ${d.escalated ? 'escalated' : ''}`}>
      <div className="decision-head">
        <span className="decision-label">{d.label}</span>
        <span className={`badge ${d.effective}`}>{d.effective}</span>
        <span className={`chip ${d.action.toLowerCase()}`}>{ACTION_LABEL[d.action]}</span>
      </div>
      <p>{d.reason}</p>
      {d.deferred && <p className="queued">Offline. Held until the connection returns.</p>}
    </li>
  );
}

export default function App() {
  const [values, setValues] = useState({});
  const [simulateOffline, setSimulateOffline] = useState(false);
  const realOnline = useOnlineStatus();
  const online = realOnline && !simulateOffline;

  const decisions = useMemo(() => routeAll(values, { online }), [values, online]);
  const summary = useMemo(() => summarize(decisions), [decisions]);
  const shown = decisions.filter((d) => !d.empty);

  const setField = (key, v) => setValues((prev) => ({ ...prev, [key]: v }));

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>DataShadow</h1>
          <p className="tagline">Check loan eligibility without handing over your profile.</p>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={simulateOffline} onChange={(e) => setSimulateOffline(e.target.checked)} />
          Simulate offline
        </label>
      </header>

      <section className="strip" aria-label="Summary">
        <div><strong>{summary.filled}</strong> fields entered</div>
        <div><strong>{summary.local}</strong> stay on this device</div>
        <div><strong>{summary.derived}</strong> sent as derived values</div>
        <div><strong>{summary.remote}</strong> sent as entered</div>
        <div className={online ? 'net on' : 'net off'}>{online ? 'Online' : 'Offline'}</div>
      </section>

      <main className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Applicant details</h2>
            <div className="actions">
              <button type="button" onClick={() => setValues(SAMPLE)}>Fill sample data</button>
              <button type="button" className="ghost" onClick={() => setValues({})}>Clear</button>
            </div>
          </div>
          <div className="fields">
            {FIELDS.map((def) => (
              <Field key={def.key} def={def} value={values[def.key]} onChange={setField}
                decision={decisions.find((d) => d.key === def.key)} />
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Privacy engine</h2>
            <span className="hint">Updates as you type</span>
          </div>
          {shown.length === 0 ? (
            <p className="empty">Start typing, or fill the sample data. Each field is classified and routed as you enter it.</p>
          ) : (
            <ul className="decisions">{shown.map((d) => <Decision key={d.key} d={d} />)}</ul>
          )}
        </section>
      </main>
    </div>
  );
}
