# MotionMark — Vision–Language–Action Annotation Studio

An independent, AI-assisted portfolio prototype demonstrating temporal annotation and review of original synthetic motion scenes. The application is not associated with any employer and does not represent prior professional annotation experience.

## Run it

No package installation, model API, account or server is required. Open `index.html` in a modern browser (or `index.html` if you are using the standalone public-source layout). All application files are static. Browser-local storage preserves edits for that browser; JSON and CSV exports are portable.

## Try the annotation workflow
1. Open **Cube to tray**. Play the animation or use the timeline and individual storyboard frames.
2. Examine and edit three intentional mock errors:
   - Reach ends at 2.25 s but the next event begins at 2.50 s. Extend Reach to 2.50 s.
   - Grasp caption infers intent and omits the visible object. Replace it with “The gripper closes around the blue cube.”
   - At 3.00–5.50 s the gripper transports the blue cube. Correct the label from Reach to Transport and write an observable caption.
3. Observe quality issues falling to zero. Review the full synthetic sequence, complete the four reviewer checks, and approve.
4. Export an approved-only JSON or CSV via **Delivery**. Full-workspace exports retain the explicit Draft/Approved status and provenance of every segment.
5. Practice distinguishing failed grasp and recovery in the second clip. The third clip is a drawer manipulation exercise.

The optional Calibration reference reveals the authored timeline so a reviewer can compare their observation. Its “Load reference sample” action populates the authored reference; it does not automatically approve any clip. An open reviewer flag blocks approval until a resolution note is recorded. Every edit or review action has a browser-local audit event.

## Dataset and provenance

Three procedural SVG clips (25 seconds total, 20 authored action events) show stylized robotic-gripper motion: cube placement, missed-grasp recovery, and drawer opening. All vector shapes and motion paths are original and synthetic. No real person, third-party video, training model, external media or copyrighted asset is used.

Initial annotations are **scripted mock suggestions** with known defects, not output from a live language model. Script reference events come directly from the animation's authored timing. Annotations added and saved in the UI are marked as manual annotation or manual review. Loading reference labels marks them as `script_reference`. This makes the provenance transparent without implying that the application uses a real AI annotation service.

## Quality rubric

- finite numeric timestamps within the clip; minimum duration 0.20 s;
- contiguous segments, allowing at most 0.05 s boundary gaps or overlaps;
- distinct scripted event matching within ±0.25 s of both reference boundaries;
- controlled action, actor, object and location vocabulary;
- simple caption length, object/actor terminology, end punctuation and speculative-language checks;
- explicit human checklist for observed caption correctness, consistent terminology, temporal boundaries and unusual events;
- unresolved reviewer flag blocks approval;
- any segment edit invalidates the previous approval.

**Important**: Deterministic checks are calibrated to these authored scenes; they do not constitute semantic caption analysis, real model benchmarking or annotation accuracy on arbitrary video. Recorded activity motion is not included. Local audit history is not a tamper-proof ledger. The app is an educational portfolio demonstration only.

## Export format

JSON includes dataset/media provenance, clip identifiers, temporal action objects (seconds), actor/object/location, caption, annotation provenance, draft or approved status, QA issues, reviewer checklist, flag, and audit events. CSV has one row per segment with the same structured annotation fields and review status. Fields are quoted, and possible spreadsheet-formula prefixes are escaped.

## Keyboard shortcuts

- Space — Play or pause
- J / L — seek backward / forward 0.25 s
- N — create new segment using current playhead
- S / E — set the editor's start/end time to the playhead
- Tab / Shift+Tab — standard form and button navigation
- Escape — close a dialog

Keyboard shortcuts are inactive while typing in form controls.

## Tests

Run `node test.js` in Node.js 18 or newer. Ten groups exercise the three synthetic clip definitions, manually correcting actual draft errors, temporal segmentation and boundary checks, terminology and caption checks, failed-grasp/recovery calibration, reviewer flags and approval invalidation, audit events, export filtering and CSV escaping, and deterministic motion positions.

The project uses HTML, CSS, vanilla JavaScript and original SVG scenes. No credentials or personal data are required.

## Interview discussion

- Why coverage alone is insufficient: two segments can overlap while their union still covers 100% of a clip.
- Why failed grasp and recovery are separate events: the block does not move when the gripper closes beside it; the subsequent visible adjustment is a recovery action.
- What automated checks can and cannot guarantee: scripted timing and vocabulary checks identify structural defects, while caption accuracy still requires human observation.
- How to preserve traceability: draft/approved status, annotation provenance and a local edit history travel with exported JSON. A real team workflow would need authenticated reviewers, server-side audit logs, production video tools, and project-specific human calibration.


## Live demo
https://motionmark-vla.centeredmug64.chatgpt.site
