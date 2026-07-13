import { useState, useEffect, useRef } from 'react';
import './index.css';

function App() {
  const [target, setTarget] = useState('127.0.0.1');
  const [startPort, setStartPort] = useState(1);
  const [endPort, setEndPort] = useState(1024);
  const [scanning, setScanning] = useState(false);
  const [logs, setLogs] = useState([]);
  const [openPorts, setOpenPorts] = useState([]);
  const wsRef = useRef(null);
  const logsEndRef = useRef(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const startScan = () => {
    if (scanning) return;
    setScanning(true);
    setLogs(prev => [...prev, { type: 'sys', msg: 'Connecting to scanner engine...' }]);
    setOpenPorts([]);

    wsRef.current = new WebSocket('ws://localhost:8000/ws/scan');

    wsRef.current.onopen = () => {
      setLogs(prev => [...prev, { type: 'sys', msg: 'Connection established. Transmitting parameters...' }]);
      wsRef.current.send(JSON.stringify({ target, start_port: startPort, end_port: endPort }));
    };

    wsRef.current.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'info') {
        setLogs(prev => [...prev, { type: 'info', msg: msg.message }]);
      } else if (msg.type === 'result') {
        const p = msg.data;
        setLogs(prev => [...prev, { type: 'alert', msg: `Open Port Detected: ${p.port}/tcp (${p.service})` }]);
        setOpenPorts(prev => [...prev, p]);
      } else if (msg.type === 'done') {
        setLogs(prev => [...prev, { type: 'sys', msg: msg.message }]);
        setScanning(false);
        wsRef.current.close();
      } else if (msg.type === 'error') {
        setLogs(prev => [...prev, { type: 'error', msg: msg.message }]);
        setScanning(false);
        wsRef.current.close();
      }
    };

    wsRef.current.onerror = () => {
      setLogs(prev => [...prev, { type: 'error', msg: 'Failed to connect to WebSocket server.' }]);
      setScanning(false);
    };
  };

  return (
    <div className="dashboard-container">
      <header className="topbar">
        <h1>PORT SCANNER ENGINE</h1>
        <div className="status-badge">
          <div className={`status-indicator ${scanning ? 'active' : 'idle'}`}></div>
          {scanning ? 'SCANNING' : 'IDLE'}
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="form-group">
            <label>Target IP/Domain</label>
            <input type="text" value={target} onChange={(e) => setTarget(e.target.value)} disabled={scanning} />
          </div>
          <div className="form-group">
            <label>Start Port</label>
            <input type="number" value={startPort} onChange={(e) => setStartPort(Number(e.target.value))} disabled={scanning} />
          </div>
          <div className="form-group">
            <label>End Port</label>
            <input type="number" value={endPort} onChange={(e) => setEndPort(Number(e.target.value))} disabled={scanning} />
          </div>
          <button className="btn-primary" onClick={startScan} disabled={scanning}>
            {scanning ? 'SCAN IN PROGRESS' : 'INITIALIZE SCAN'}
          </button>
        </aside>

        <main className="main-content">
          <div className="data-panel">
            <h2 className="section-title">Discovered Vulnerabilities ({openPorts.length})</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Port</th>
                  <th>Service Protocol</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {openPorts.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                      No open ports detected yet.
                    </td>
                  </tr>
                ) : (
                  openPorts.map((p, i) => (
                    <tr key={i}>
                      <td className="port-cell">{p.port}/tcp</td>
                      <td className="service-cell">{p.service}</td>
                      <td className="status-cell">OPEN</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="terminal-panel">
            <div className="terminal-header">Engine Output Log</div>
            <div className="terminal-output">
              {logs.map((log, i) => (
                <div key={i} className={`log-entry log-${log.type}`}>
                  [{new Date().toLocaleTimeString()}] {log.msg}
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
