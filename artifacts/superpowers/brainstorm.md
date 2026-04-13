## Goal
Build a secure, modern web application using **Node.js + Angular** that allows a sysadmin to select a server, browse/search a dynamic library of `.sh` diagnostic scripts (with rich metadata), fill in script parameters, and execute the script remotely via the company's bash utility — all from a polished, single-page web interface.

## Constraints
- **Auth:** HTTP Basic Authentication (browser-native credential popup). Single user. Credentials stored in environment variables or a local `.env` file.
- **Backend:** Node.js (Express).
- **Frontend:** Angular (latest stable).
- **Scripts:** Always `.sh` files. Stored in a designated backend directory (e.g., `./scripts/`). Each script includes a structured comment header for metadata (name, description, parameters).
- **Execution model:** One script at a time, run via `./company_script.sh <server_name> <command_or_script>`.
- **No user management, no script editor, no multi-execution queues** in the MVP.

## Known context
- The company's bash script handles all SSH/credential complexity. The web app only needs to invoke it as a subprocess.
- Script metadata will follow a convention like:
  ```bash
  #!/bin/bash
  # @name: Check Disk Usage
  # @description: Reports disk usage for all mounted partitions
  # @param: threshold - Alert threshold percentage (default: 80)
  ```
- The backend parses these headers at runtime to populate the frontend's script library.
- URL parameters (e.g., `?server=SRV-123&script=check_disk`) pre-fill the form but remain editable.

## Risks
- **Command Injection:** Dynamic script arguments and editable server names must be strictly sanitized on the backend before being interpolated into the shell command. Allowlisting script filenames and validating argument types is critical.
- **Script Header Convention:** If the metadata convention isn't enforced, scripts without proper headers will appear in the UI with missing info. The backend should gracefully handle missing metadata (e.g., default to filename).
- **Subprocess Hangs:** A remote script that hangs or produces huge output could block the backend. A timeout and output size limit should be enforced.

**Option 1 (Monorepo)**. A single repository with `frontend/` and `backend/` directories is the simplest to develop, run, and deploy for a single-user internal tool. Express serves the Angular build in production and proxies API calls during development. One `npm start` spins everything up.

## Acceptance criteria
1. Accessing the app prompts for HTTP Basic Auth credentials; incorrect credentials are rejected.
2. The UI displays a server name input field that is auto-populated from the `?server=` URL parameter and remains editable.
3. The UI presents a searchable, browsable script library showing each script's **name**, **description**, and **parameters** (parsed from `.sh` file headers).
4. Selecting a script dynamically renders input fields for its declared parameters.
5. Clicking "Execute" sends the server name, selected script, and parameter values to the backend.
6. The backend sanitizes all inputs, invokes `./company_script.sh <server> <constructed_command>`, and streams/returns the output.
7. The output is displayed in a formatted, color-coded terminal-style panel in the UI.
8. Scripts are loaded dynamically from a `./scripts/` directory — adding a new `.sh` file with proper headers makes it immediately available without restarting the app.
