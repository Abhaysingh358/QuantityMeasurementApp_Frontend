import React, { useState, useEffect } from 'react';
import '../styles/dashboard.css';
import { API, UNITS, MEASUREMENT_TYPES, OPERATIONS, OP_TITLES, getTypeForUnit } from '../utils/constants';
import { authHeaders } from '../utils/token';

export default function DashboardPage({ onLogout }) {
  const [op, setOp]           = useState('compare');
  const [userEmail, setEmail] = useState('');
  const [history, setHistory] = useState([]);
  const [result, setResult]   = useState(null);   // { value, cls }
  const [loading, setLoading] = useState(false);

  // Operand 1
  const [v1,  setV1]  = useState('');
  const [mt1, setMt1] = useState(MEASUREMENT_TYPES[0]);
  const [u1,  setU1]  = useState(UNITS[MEASUREMENT_TYPES[0]][0]);

  // Operand 2
  const [v2,  setV2]  = useState('');
  const [mt2, setMt2] = useState(MEASUREMENT_TYPES[0]);
  const [u2,  setU2]  = useState(UNITS[MEASUREMENT_TYPES[0]][0]);

  // Convert target
  const [targetUnit, setTargetUnit] = useState(UNITS[MEASUREMENT_TYPES[0]][0]);

  useEffect(() => {
    loadUser();
    loadHistory();
  }, []);

  //  USER 
  async function loadUser() {
    try {
      const res  = await fetch(`${API}/api/Auth/me`, { headers: authHeaders() });
      const data = await res.json();
      setEmail(data.email || '');
    } catch { /* silent */ }
  }

  //  HISTORY 
  async function loadHistory() {
    try {
      const res   = await fetch(`${API}/api/history`, { headers: authHeaders() });
      const items = await res.json();
      setHistory(Array.isArray(items) ? items : []);
    } catch {
      setHistory([]);
    }
  }

  // MEASUREMENT TYPE / UNIT SYNC
  function handleMt1Change(val) {
    setMt1(val);
    const units = UNITS[val];
    setU1(units[0]);
    setTargetUnit(units[0]);
  }

  function handleMt2Change(val) {
    setMt2(val);
    setU2(UNITS[val][0]);
  }

  function handleU1Change(val) {
    setU1(val);
    const type = getTypeForUnit(val);
    if (type) setMt1(type);
  }

  function handleU2Change(val) {
    setU2(val);
    const type = getTypeForUnit(val);
    if (type) setMt2(type);
  }

  //  CALCULATE 
  async function calculate() {
    setLoading(true);
    setResult(null);

    const url  = `${API}/api/QuantityMeasurement/${op}`;
    const body = op === 'convert'
      ? JSON.stringify({
          input:      { value: parseFloat(v1) || 0, unit: u1, measurementType: mt1 },
          targetUnit,
        })
      : JSON.stringify({
          first:  { value: parseFloat(v1) || 0, unit: u1, measurementType: mt1 },
          second: { value: parseFloat(v2) || 0, unit: u2, measurementType: mt2 },
        });

    try {
      const res  = await fetch(url, { method: 'POST', headers: authHeaders(), body });
      const data = await res.json();

      if (!res.ok) {
        setResult({ value: data.error || 'An error occurred.', cls: 'error' });
        return;
      }

      let displayVal, cls;

      if (op === 'compare') {
        const isEqual = data === true || data.result === true;
        displayVal    = isEqual ? 'EQUAL ✓' : 'NOT EQUAL ✗';
        cls           = isEqual ? 'true-val' : 'false-val';
      } else if (op === 'divide') {
        displayVal = String(typeof data === 'number' ? data : data.result || data.value || data);
        cls        = 'success';
      } else {
        displayVal = `${data.value || ''} ${data.unit || ''}`.trim();
        cls        = 'success';
      }

      setResult({ value: displayVal, cls });
      loadHistory(); // refresh from backend
    } catch {
      setResult({ value: 'Cannot connect to server. Is the backend running?', cls: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* NAVBAR */}
      <nav>
        <div className="nav-brand">QuantiCalc</div>
        <div className="nav-right">
          <span className="nav-email">{userEmail}</span>
          <button className="btn-logout" onClick={onLogout}>Logout</button>
        </div>
      </nav>

      <div className="dash-container">
        {/* OPERATION SELECTOR */}
        <div className="op-selector">
          {OPERATIONS.map(o => (
            <button
              key={o.id}
              className={`op-btn${op === o.id ? ' active' : ''}`}
              onClick={() => { setOp(o.id); setResult(null); }}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="main-grid">
          {/* ── CALCULATOR ── */}
          <div className="calc-card">
            <div className="card-title">
              <span>{OP_TITLES[op]}</span>
              <span className="badge">{op}</span>
            </div>

            {/* OPERAND 1 */}
            <div className="operand-label">First Quantity</div>
            <div className="operand-row">
              <div className="form-group">
                <label htmlFor="v1">Value</label>
                <input
                  id="v1"
                  type="number"
                  placeholder="0"
                  step="any"
                  value={v1}
                  onChange={e => setV1(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="u1">Unit</label>
                <select id="u1" value={u1} onChange={e => handleU1Change(e.target.value)}>
                  {UNITS[mt1].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 22 }}>
              <label htmlFor="mt1">Measurement Type</label>
              <select id="mt1" value={mt1} onChange={e => handleMt1Change(e.target.value)}>
                {MEASUREMENT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            {/* OPERAND 2 — hidden for Convert */}
            {op !== 'convert' && (
              <>
                <div className="operand-label">Second Quantity</div>
                <div className="operand-row">
                  <div className="form-group">
                    <label htmlFor="v2">Value</label>
                    <input
                      id="v2"
                      type="number"
                      placeholder="0"
                      step="any"
                      value={v2}
                      onChange={e => setV2(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="u2">Unit</label>
                    <select id="u2" value={u2} onChange={e => handleU2Change(e.target.value)}>
                      {UNITS[mt2].map(u => <option key={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 22 }}>
                  <label htmlFor="mt2">Measurement Type</label>
                  <select id="mt2" value={mt2} onChange={e => handleMt2Change(e.target.value)}>
                    {MEASUREMENT_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </>
            )}

            {/* TARGET UNIT — Convert only */}
            {op === 'convert' && (
              <>
                <div className="operand-label">Convert To</div>
                <div className="form-group" style={{ marginBottom: 22 }}>
                  <label htmlFor="target-unit">Target Unit</label>
                  <select
                    id="target-unit"
                    value={targetUnit}
                    onChange={e => setTargetUnit(e.target.value)}
                  >
                    {UNITS[mt1].map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </>
            )}

            <button className="btn-calc" onClick={calculate} disabled={loading}>
              {loading ? <><span className="spinner" /> Calculating...</> : 'Calculate'}
            </button>

            {result && (
              <div className="result-box">
                <div className="result-label">Result</div>
                <div className={`result-value ${result.cls}`}>{result.value}</div>
              </div>
            )}
          </div>

          {/* ── HISTORY ── */}
          <div className="history-card">
            <div className="history-title">
              History
              <button className="history-clear" onClick={() => setHistory([])}>
                Clear all
              </button>
            </div>
            <div className="history-list">
              {history.length === 0 ? (
                <div className="history-empty">No calculations yet</div>
              ) : (
                history.map((h, i) => {
                  const expr = h.operand2
                    ? `${h.operand1}  ${h.operation}  ${h.operand2}`
                    : h.operand1;
                  const time = h.createdAt
                    ? new Date(h.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '';
                  return (
                    <div key={i} className="history-item">
                      <div className="history-op">{h.operation}</div>
                      <div className="history-expr">{expr}</div>
                      <div className="history-res">{h.result}</div>
                      <div className="history-time">{time}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
