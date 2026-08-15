# Manager workspace format

Treat the object returned by `get_workspace` as the current source. A complete
candidate contains `schemaVersion`, `ownerId`, `channels`, `categories`,
`studies`, `guides`, and `projects`.

Keep these relationships true:

- `ownerId` equals the active manager ID.
- Every channel lists only its own category IDs.
- Every category points to one owned channel and lists existing study/guide IDs.
- Every study points to its channel and parent category.
- Every project has an owned `appChannelId`, an existing `studyId`, and blocks.
- IDs are lowercase words separated by hyphens and unique across their list.
- Public assets use `/workspaces/<manager-id>/...` URLs.
- Uploadable asset paths begin with `public/` inside the owned workspace.

The canonical local file is `My Shot Notes/shot-notes-workspace.json`. Write
pure JSON only:

```json
{
  "schemaVersion": 1,
  "managerId": "manager-id",
  "publicUrl": "https://vcapital-editing-guides.morning-forest-fe7d.workers.dev",
  "localAssets": {
    "/workspaces/<manager-id>/media/channels/example-1a2b3c4d.png":
      "./workspaces/<manager-id>/media/channels/example-1a2b3c4d.png"
  },
  "workspace": {}
}
```

Keep `manager-config.js` synchronized from the same data as an offline recovery
copy. It is not the source used by the standard live Chrome page.

Keep the workspace itself canonical. A picture field inside `workspace` uses a
public URL beginning `/workspaces/<manager-id>/media/...`. `localAssets` maps
that canonical URL to the copied file inside `My Shot Notes`, so the same
picture appears locally before publication. During publishing, send the copied
file as the matching `public/media/...` owned asset. Never put the local
`./workspaces/...` path inside the canonical workspace.

Serialize data with a JSON serializer. Never concatenate a title, description,
guide text, or Notion text into executable source. The live page reads the JSON
again when it changes, so its channel names, pictures, thumbnails, guides, and
reviews update automatically without closing the app.

Before removing any channel, study, guide, or project, show the exact item names
and ask a separate direct question. Preserve a dated configuration and review
backup first.
