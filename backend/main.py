import json
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from scanner import scan_ports

app = FastAPI(title="Advanced Port Scanner API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "Terminal Active", "message": "Cyberpunk Scanner Backend Running"}

@app.websocket("/ws/scan")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    
    try:
        # Wait for scan parameters from the frontend
        data = await websocket.receive_text()
        params = json.loads(data)
        
        target = params.get("target", "127.0.0.1")
        start_port = int(params.get("start_port", 1))
        end_port = int(params.get("end_port", 1000))
        
        await websocket.send_text(json.dumps({"type": "info", "message": f"Initializing scan against {target} ({start_port}-{end_port})..."}))

        # Define the callback to stream open ports
        async def on_port_open(result: dict):
            await websocket.send_text(json.dumps({"type": "result", "data": result}))

        # Run the scan
        await scan_ports(target, start_port, end_port, on_port_open)
        
        await websocket.send_text(json.dumps({"type": "done", "message": "Scan complete."}))
        
    except Exception as e:
        await websocket.send_text(json.dumps({"type": "error", "message": str(e)}))
    finally:
        await websocket.close()
