# Manager pictures and media

Use this workflow for a channel avatar, category thumbnail, study thumbnail,
guide thumbnail, or image bundled with a finished guide. Keep the conversation
simple and handle the file work for the manager.

Start with:

> Choose the picture you want. I'll copy it into your Shot Notes folder and
> show it in the local app. It will remain local until you approve publication.

Ask one short question: which channel, category, study, or guide should use the
picture? If the answer is already clear, do not ask again.

## Safe local import

1. Accept AVIF, GIF, JPEG, JPG, PNG, SVG, or WebP images only.
2. Refuse a file larger than five MiB (5 MiB). A publication may contain no
   more than 50 assets and no more than 25 MiB of manager assets in total.
3. Never leave a picture connected directly to Desktop or Downloads. Any image
   selected there must first be copied into the manager's own `My Shot Notes`
   workspace.
4. Make a dated backup of `shot-notes-workspace.json` before changing it, and
   preserve the synchronized offline `manager-config.js` copy.
5. Calculate a short content fingerprint and make a safe versioned filename,
   such as `channel-avatar-1a2b3c4d.png`. A replacement receives a new
   fingerprint and filename so browsers do not keep showing an old picture.
6. Copy the file into:

   `My Shot Notes/workspaces/<manager-id>/media/<role>/<versioned-filename>`

   Use a simple role such as `channels`, `categories`, `studies`, or `guides`.
7. In the canonical workspace, set the picture field to:

   `/workspaces/<manager-id>/media/<role>/<versioned-filename>`

8. In `shot-notes-workspace.json`, preserve all existing entries and add this
   `localAssets` mapping:

   ```javascript
   localAssets: {
     "/workspaces/<manager-id>/media/<role>/<versioned-filename>":
       "./workspaces/<manager-id>/media/<role>/<versioned-filename>"
   }
   ```

9. Keep the live Chrome page open. It updates automatically within a few
   seconds. Confirm the picture is visibly present on the intended item and end
   this local step with `Saved locally`.

If the local app cannot load the new picture, check the copied file, mapping,
and canonical URL. If it still fails, restore the dated backup and report
`Stopped safely`. Never tell the manager that a picture cannot appear locally
or that publication is required for preview.

## Replacing a picture

Keep the same workflow and create a newly fingerprinted filename. Point the
workspace at the new canonical URL and add the new `localAssets` mapping. Do not
automatically delete the previous file; it may belong to a published version or
be needed for recovery.

## Publication mapping

Local preview and publication are separate. During validation, read the copied
file and send it through the Shot Notes connector as an owned asset at:

`public/media/<role>/<versioned-filename>`

The connector places it inside the active manager's public workspace. Show the
picture in the validation summary and still require the manager's fresh direct
yes before publishing. Do not upload any picture merely because the local
preview worked.
