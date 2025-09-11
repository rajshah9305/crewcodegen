# CrewCodeGen Live

CrewCodeGen Live is a professional, production-ready web application that allows users to enter high-level software requirements in natural language through an interactive web interface. The backend then uses a team of crewAI agents, powered by the Cerebras large language model, to generate the code. The key feature of this application is its live interface: the user can see the agents' workflow and progress in real-time.

## Features

*   **Interactive Web Interface:** A clean and modern UI to enter software requirements.
*   **Real-time Progress:** Live streaming of the AI agents' conversation and task progress using WebSockets.
*   **AI-Powered Code Generation:** A team of four specialized `crewAI` agents (Product Manager, Software Architect, Developer, and QA Tester) collaborate to generate code.
*   **Cerebras LLM Integration:** Powered by the `llama-4-maverick-17b-128e-instruct` model from Cerebras.
*   **Scalable Backend:** Built with FastAPI, a modern, high-performance Python web framework.

## Technology Stack

*   **Backend:**
    *   Python 3
    *   FastAPI
    *   `crewAI` & `crewAI[tools]`
    *   `python-socketio`
    *   `uvicorn`
    *   `python-dotenv`
    *   `langchain-openai` (for Cerebras integration)
*   **Frontend:**
    *   HTML5
    *   CSS3
    *   JavaScript (ES6+)
    *   Socket.IO Client

## Project Structure

```
/
|-- backend/
|   |-- app/
|   |   |-- __init__.py
|   |   |-- main.py         # FastAPI & Socket.IO server
|   |   |-- crew.py         # crewAI crew assembly
|   |   |-- agents.py       # crewAI agent definitions
|   |   |-- tasks.py        # crewAI task definitions
|   |   `-- utils/
|   |-- requirements.txt    # Python dependencies
|   |-- my.env              # Environment variables (was .env)
|   `-- venv/               # Python virtual environment
|-- frontend/
|   |-- index.html
|   |-- css/
|   |   `-- style.css
|   |-- js/
|   |   `-- main.js
|-- README.md
```

## Setup and Running the Application

### Backend Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Create a Python virtual environment:**
    ```bash
    python3 -m venv venv
    ```

3.  **Activate the virtual environment:**
    *   On macOS and Linux:
        ```bash
        source venv/bin/activate
        ```
    *   On Windows:
        ```bash
        venv\Scripts\activate
        ```

4.  **Install the dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

5.  **Configure Environment Variables:**
    This project uses a file named `my.env` in the `backend` directory to store environment variables. This was due to limitations in the development environment with `.env` files. You can rename it to `.env` if you prefer, but make sure to update the path in `backend/app/agents.py`.

    The `my.env` file should contain:
    ```
    OPENAI_API_KEY="csk-fd9554wf4jdn99yd8wd5j3cyhcwmn53f8vt8nwn9h5449ek5"
    OPENAI_MODEL_NAME="llama-4-maverick-17b-128e-instruct"
    OPENAI_API_BASE="https://api.cerebras.com/v1"
    ```

6.  **Run the backend server:**
    From the `backend` directory, run the following command:
    ```bash
    uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    ```
    The server should now be running on `http://localhost:8000`.

### Frontend Setup

1.  **Open the `index.html` file:**
    Navigate to the `frontend` directory and open the `index.html` file in your web browser.

    You can usually do this by double-clicking the file or by using a command like:
    *   On macOS: `open frontend/index.html`
    *   On Linux: `xdg-open frontend/index.html`

## How to Use

1.  Make sure the backend server is running.
2.  Open `frontend/index.html` in your browser.
3.  Enter your software requirement in the text area (e.g., "Create a Python function that calculates the Fibonacci sequence.").
4.  Click the "Generate Code" button.
5.  Watch the agent conversation log for real-time updates.
6.  The final generated code and test suite will appear in the "Final Result" panel.
