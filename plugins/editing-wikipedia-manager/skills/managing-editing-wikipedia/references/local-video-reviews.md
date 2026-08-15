# Local channels, tags, and video reviews

## Shape the channel first

Ask for a two- or three-sentence description of the channel before suggesting
tags. Then propose four to six clear tags that match what the manager wants to
study and ask which ones they want to keep or change.

Before creating a channel, read `klaus-channel-standard.md`. Recommend its
KLAUS-inspired hierarchy as the default, explain it in one short paragraph,
and ask whether the manager wants to keep it or change the structure or visual
style. Their preference wins as long as the workspace relationships remain
valid.

Examples are suggestions, not defaults:

- Shot analysis: Broad, Normal, Close-up, Narrator / Whiteboard.
- Character work: Pose, Expression, Silhouette, Interaction.
- Editing rhythm: Setup, Escalation, Reveal, Pause, Payoff.
- Space: Map / Location, Confinement, Exit, Scale, Obstacle.

Use the approved tags to create one study and one stable colour legend. Prefix
new channel, category, study, guide, and legend IDs with the manager ID and
channel ID. Read `workspace-format.md` before changing the configuration.
The app accepts the active study's own legend IDs; never replace manager tags
with KLAUS tag IDs. If the manager later asks for a different highlight colour,
change only that tag's `color`, preserve its stable ID, back up the workspace,
and verify the new colour in the open local app.

## Open the live local app

Update `My Shot Notes/shot-notes-workspace.json`, preserve a dated copy, and
keep `manager-config.js` synchronized for offline recovery. The open Chrome page
on Mac or Windows updates automatically within a few seconds. If it is not open,
use `https://shot-notes-manager-authoring.morning-forest-fe7d.workers.dev` and
ask the manager to click `Connect My Shot Notes folder` once. Explain these
visible actions one at a time:

1. Open the channel and study.
2. Choose `Add video` and paste the video link and transcript.
3. Select transcript words, then choose one tag at the top.
4. Add a timestamp or teaching note when it helps.
5. Mark standout moments only when the passage deserves separate attention.
6. Use undo for a mistake.

A newly added local review is unfinished by definition. It must remain
clickable and show `READY TO REVIEW` so the manager can begin highlighting.
Only the public view labels an unfinished review `COMING SOON` and disables it.
Once the review has a saved highlight, standout, or analysis note, it is
public-ready.

If a visible manager tag ever reports `Unknown highlight category`, do not
delete the review or rename its tags. Treat the local app fallback as outdated:
make a backup, apply the plugin workspace update, reload the live authoring
page, and retry one small selection with the same tag. Report success only
after the highlight appears in the transcript with the configured colour.

Do not rush through the list. Wait for the current action to work before
explaining the next one.

The app saves in that browser. Say `Saved locally`, never "published." When the
review is ready, ask the manager to use the homepage's top-right `Download JSON
backup` button and place the file in the Cowork Project. That one backup covers
all channels owned by the signed-in manager. Preserve the previous backup.
Compare project, highlight, and standout counts before merging it into the
candidate workspace.

If a folder edit does not appear, first confirm that Chrome still shows the
connected `My Shot Notes` folder and that `shot-notes-workspace.json` changed.
Do not close the app, create another HTML file, or invent an operating-system-
specific setup path.

If the backup contains another manager, an unknown channel, or an unknown
study, stop without changing the current configuration.

For a channel picture, category or study thumbnail, guide thumbnail, or guide
image, read and follow `manager-media.md`. Do not point the app directly at a
file in Desktop, Downloads, or another folder.
