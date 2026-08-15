# Publishing owned content

## Prepare without publishing

1. Call `get_workspace` and merge only the manager's local candidate.
2. Preserve dated copies of the local configuration, review backup, and guide
   assets. For every `localAssets` picture, confirm the file exists inside `My
   Shot Notes/workspaces/<manager-id>/media/...`, then include its bytes at the
   matching owned connector path `public/media/...`.
3. Call `validate_workspace_update` with the complete candidate, owned assets,
   and `allowRemovals: false` unless the manager separately confirmed the exact
   removals.
4. If validation stops, report `Stopped safely`. Fix only owned content and
   validate again. Never search for a different publishing route.
5. When validation succeeds, show the channel names, before/after counts,
   removals, asset count, and what viewers will notice. List each new or
   replaced picture by its friendly role, filename, and size. End with:

   “Ready to publish. This will update your public channel. Would you like me
   to publish this exact update now?”

Wait for a direct yes/no answer. A vague response, an earlier yes, or permission
to edit locally is not a fresh yes to publish.

## Publish the exact candidate

After a fresh yes, call `publish_workspace_update` once with the unchanged
candidate, its current validation token, and `confirmed: true`. If the content
changed, the token expired, GitHub moved, or the token was already used, stop
safely and return to validation. Never weaken or bypass the check.

Poll `get_publication_status` for the returned commit. While it is waiting or
running, say publication is still being checked. If the workflow fails or the
live page is not view-only, report `Stopped safely` and include the workflow
link.

Say `Published` only when status is `published` and the receipt includes the
commit, workflow link, public URL, and `viewOnly: true`. Give the manager the
public link in the same message.
