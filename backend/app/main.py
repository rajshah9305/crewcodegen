import socketio
import logging
from fastapi import FastAPI
from socketio import ASGIApp
from .crew import CodeGenerationCrew


# --- FastAPI and Socket.IO Setup ---
app = FastAPI()
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")
socket_app = ASGIApp(sio)
app.mount("/", socket_app)


# --- Real-time Logging Handler ---
class SocketIOHandler(logging.Handler):
    def __init__(self, sid, sio_server):
        super().__init__()
        self.sid = sid
        self.sio_server = sio_server

    def emit(self, record):
        log_entry = self.format(record)
        # This is called from a different thread, so we use the server's emit
        self.sio_server.emit("log", {"data": log_entry}, room=self.sid)


# --- Background Crew Task ---
def run_crew_task(sid, requirement, sio_server):
    """Runs the crew in a background task."""
    handler = SocketIOHandler(sid, sio_server)
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    handler.setFormatter(formatter)

    crew_logger = logging.getLogger("crewai")
    crew_logger.addHandler(handler)
    crew_logger.setLevel(logging.INFO)

    try:
        crew = CodeGenerationCrew(requirement)
        result = crew.run()
        sio_server.emit("log", {"data": "Crew execution finished."}, room=sid)
        sio_server.emit("result", {"data": result}, room=sid)
    except Exception as e:
        sio_server.emit("log", {"data": f"An error occurred: {str(e)}"}, room=sid)
    finally:
        crew_logger.removeHandler(handler)


# --- Socket.IO Event Handlers ---
@sio.event
async def connect(sid, environ):
    print(f"Socket.IO connected: {sid}")
    await sio.emit("log", {"data": "Welcome to CrewCodeGen Live!"}, room=sid)


@sio.event
async def disconnect(sid):
    print(f"Socket.IO disconnected: {sid}")


@sio.event
async def start_generation(sid, data):
    requirement = data.get("requirement")
    if not requirement:
        await sio.emit("log", {"data": "Error: Requirement is missing."}, room=sid)
        return

    await sio.emit(
        "log",
        {"data": f"Starting code generation for: {requirement}"},
        room=sid
    )

    # Run the crew in a background task
    sio.start_background_task(run_crew_task, sid, requirement, sio)


# --- Uvicorn Runner ---
if __name__ == "__main__":
    import uvicorn
    # Note: Running this directly will not work with the virtualenv setup
    # in the current execution environment. This is for local development.
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
