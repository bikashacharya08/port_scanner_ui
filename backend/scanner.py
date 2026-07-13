import asyncio
import socket

async def check_port(ip: str, port: int, timeout: float = 1.0) -> dict | None:
    """Check a single port asynchronously."""
    conn = asyncio.open_connection(ip, port)
    try:
        reader, writer = await asyncio.wait_for(conn, timeout=timeout)
        writer.close()
        await writer.wait_closed()
        
        # Try to guess common services
        service = "unknown"
        if port == 80: service = "http"
        elif port == 443: service = "https"
        elif port == 22: service = "ssh"
        elif port == 21: service = "ftp"
        elif port == 3306: service = "mysql"
        elif port == 5432: service = "postgresql"
        elif port == 27017: service = "mongodb"
        elif port == 8080: service = "http-alt"
        
        return {"port": port, "state": "open", "service": service}
    except (asyncio.TimeoutError, ConnectionRefusedError, OSError):
        return None

async def scan_ports(target: str, start_port: int, end_port: int, callback):
    """Scan a range of ports and trigger a callback for open ones."""
    try:
        ip = socket.gethostbyname(target)
    except socket.gaierror:
        await callback({"error": f"Could not resolve hostname {target}"})
        return

    # Use a semaphore to limit concurrent connections
    semaphore = asyncio.Semaphore(1000)

    async def scan_with_semaphore(port):
        async with semaphore:
            result = await check_port(ip, port)
            if result:
                await callback(result)

    tasks = [scan_with_semaphore(port) for port in range(start_port, end_port + 1)]
    await asyncio.gather(*tasks)
