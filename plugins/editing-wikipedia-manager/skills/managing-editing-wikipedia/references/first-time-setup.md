# First-time setup

Use one short question at a time throughout this setup.

1. Say: "I'll connect your own private channel workspace and open your Shot
   Notes page. You won't need to install or learn any technical tools."
2. Check that the bundled `shot-notes-manager` connector and its
   `get_manager_status` tool are available. The connector is declared in the
   plugin's `.mcp.json`; do not look for a separately installed program.
3. Call `get_manager_status`. Do not say the connection works until this call
   succeeds.
4. If Cowork asks to connect Shot Notes, ask the manager to choose `Connect`.
   The browser may ask them to sign into GitHub. They personally enter their
   password, passkey, and verification code; never ask them to paste any of
   those into Claude.
5. If they do not have a GitHub account, explain the visible signup page one
   step at a time. Ask only for the finished username after the account exists.
6. If the connector or tool is unavailable, report `Stopped safely` and say the
   plugin's Shot Notes connection needs to be enabled. There is no fallback to
   a Git command, GitHub CLI, a token, a ZIP with credentials, or Debuti
   connecting the computer.
7. If status is `unknown` or `pending`, report `Stopped safely`. Tell them their
   username is the only item Debuti needs to activate once. Do not offer a
   different connection method.
8. If status is `active`, call `get_workspace`.
9. The plugin does not run actions silently during installation. The manager's
   first setup conversation is the trigger. Treat their request to set up the
   workspace as permission to automatically create the complete folder
   structure; do not ask them to create the folders themselves.
10. Use Cowork's file tools to find the computer's normal Documents folder and
    create any missing parent folders for this standard visible location:

   `Documents → Editing Wikipedia → <manager name> → My Shot Notes`

   For Tobias, use:

   `Documents → Editing Wikipedia → Tobias → My Shot Notes`

    This visible location is the same on Mac and Windows. Do not show Tobias a
    terminal command or a technical `/Users/...` or `C:\Users\...` path.
    Use Cowork's file tools only inside the `Editing Wikipedia` folder. Do not
    read, list, inspect, or change anything else in Documents.
    If the folder already exists, preserve it and use that same folder.
11. If Cowork or the operating system blocks file access, explain one visible
    action only: ask Tobias to allow access to `Documents` in the permission
    prompt or folder picker. After he allows it, retry the automatic folder
    creation. Tobias does not need to create or name any folder himself. Do not
    claim the folder exists until the file tool confirms it.
12. Write `My Shot Notes/shot-notes-workspace.json` as pure JSON with the active
    manager, the public site address, existing local-picture mappings, and the
    complete workspace:

    ```json
    {
      "schemaVersion": 1,
      "managerId": "manager-id",
      "publicUrl": "https://vcapital-editing-guides.morning-forest-fe7d.workers.dev",
      "localAssets": {},
      "workspace": {}
    }
    ```

    If it already exists, make a dated backup first and preserve its
    `localAssets`. Serialize all values as data. Keep the bundled
    `manager-config.js` synchronized from the same data only so the offline
    recovery app is usable.
13. Read `${CLAUDE_PLUGIN_ROOT}/workspace-release.json`. Compare its version
    with `My Shot Notes/.editing-wikipedia-manager-version.json`. For a first
    setup, missing marker, changed version, or damaged fallback file, run the
    bundled safe updater:

    `node "${CLAUDE_PLUGIN_ROOT}/scripts/update-workspace.mjs" --workspace "<My Shot Notes folder>"`

    This is Claude's action, not something the manager types. If `node` is not
    available, use Cowork's file tools to perform the same allowlisted copy from
    the release manifest. Before replacing any existing managed fallback file,
    create a dated backup below `My Shot Notes/backups/`. Do not replace or
    overwrite `shot-notes-workspace.json`, `manager-config.js`, media, guides,
    workspaces, or existing backups. Record project, highlight, and standout
    counts before and after. Write the version marker only when the files and
    counts validate; restore the dated backup and report `Stopped safely` on
    failure.
14. Before opening Chrome, say the exact visible location where the folder was
    prepared. For Tobias say: "Your folder is in Documents → Editing Wikipedia
    → Tobias → My Shot Notes. You can return to this location whenever you need
    it."
15. Open this clickable page in Chrome on either Mac or Windows:
    `https://shot-notes-manager-authoring.morning-forest-fe7d.workers.dev`.
    Ask the manager to click `Connect My Shot Notes folder`, choose the `My Shot
    Notes` folder, and approve the browser's folder prompt. Explicitly say to
    select `My Shot Notes`, not its parent `Tobias` folder. Confirm they see
    their channel and `Saved locally`.

If an existing `My Shot Notes` folder already contains work somewhere else, do
not create a second copy or move it automatically. Preserve it, tell the manager
its exact visible location, and connect that existing folder.

The connected page checks `shot-notes-workspace.json` and updates automatically
when Claude changes the folder. Keep the page open; do not create renamed HTML
files to defeat browser caching.

If the hosted page is unavailable, give the manager a clickable `Open Shot Notes.html`
link from `My Shot Notes` as the offline fallback. Check that the
HTML file, `manager-config.js`, and `assets` folder stayed together. Do not
download a command-line tool or ask Debuti to connect the computer.

If an existing static app already contains reviews, first use its homepage
`Download JSON backup` button. Preserve that file, connect the hosted page, and
restore only after showing the before/after counts and receiving confirmation.

Finish by asking: "What kind of channel would you like to work on first?"

## Later plugin updates

When Claude reports that the marketplace installed a newer plugin, tell the
manager only: "The Editing Wikipedia Manager was updated. Please reload the
plugin or restart Claude, then I will continue." After reload, compare the two
version files and run the safe updater above if needed. Never ask the manager to
reinstall a ZIP for a normal update.
