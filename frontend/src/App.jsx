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
    setLogs(prev => [...prev, `[System] Connecting to scanner engine...`]);
    setOpenPorts([]);

    // Connect to WebSocket
    wsRef.current = new WebSocket('ws://localhost:8000/ws/scan');

    wsRef.current.onopen = () => {
      setLogs(prev => [...prev, `[System] Connection established. Transmitting parameters...`]);
      wsRef.current.send(JSON.stringify({ target, start_port: startPort, end_port: endPort }));
    };

    wsRef.current.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'info') {
        setLogs(prev => [...prev, `[Info] ${msg.message}`]);
      } else if (msg.type === 'result') {
        const p = msg.data;
        setLogs(prev => [...prev, `[Alert] Open Port Detected: ${p.port}/tcp (${p.service})`]);
        setOpenPorts(prev => [...prev, p]);
      } else if (msg.type === 'done') {
        setLogs(prev => [...prev, `[System] ${msg.message}`]);
        setScanning(false);
        wsRef.current.close();
      } else if (msg.type === 'error') {
        setLogs(prev => [...prev, `[Error] ${msg.message}`]);
        setScanning(false);
        wsRef.current.close();
      }
    };

    wsRef.current.onerror = () => {
      setLogs(prev => [...prev, `[Error] Failed to connect to WebSocket server.`]);
      setScanning(false);
    };
  };

  return (
    <div className="dashboard">
      <header className="header">
        <h1>root@sys:~# Port Scanner UI</h1>
        <div className="status">Status: {scanning ? <span className="active">SCANNING</span> : <span className="idle">IDLE</span>}</div>
      </header>

      <main className="content">
        <aside className="controls">
          <div className="input-group">
            <label>Target IP/Domain</label>
            <input type="text" value={target} onChange={(e) => setTarget(e.target.value)} disabled={scanning} />
          </div>
          <div className="input-group">
            <label>Start Port</label>
            <input type="number" value={startPort} onChange={(e) => setStartPort(Number(e.target.value))} disabled={scanning} />
          </div>
          <div className="input-group">
            <label>End Port</label>
            <input type="number" value={endPort} onChange={(e) => setEndPort(Number(e.target.value))} disabled={scanning} />
          </div>
          <button className="scan-btn" onClick={startScan} disabled={scanning}>
            {scanning ? 'EXECUTING...' : './start_scan.sh'}
          </button>
        </aside>

        <section className="results">
          <h2>Discovered Vulnerabilities ({openPorts.length})</h2>
          <div className="port-grid">
            {openPorts.map((p, i) => (
              <div key={i} className="port-card">
                <span className="port-num">{p.port}</span>
                <span className="port-service">{p.service}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="terminal">
        <div className="terminal-header">Terminal Log Output</div>
        <div className="terminal-body">
          {logs.map((log, i) => (
            <div key={i} className="log-line">{log}</div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </footer>
    </div>
  );
}

export default App;
