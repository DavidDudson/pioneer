# 0093. A picker of a table opens in a modal, a single column stays inline

- Status: Accepted
- Date: 2026-11-30
- Amends: [0054](0054-pickers-are-tables.md)

## Context

[0054](0054-pickers-are-tables.md) made every pick a table that opens inline below its trigger, in the page flow.
That suits a list of names. A table with several columns, search and sort is a task of its own: inline it pushes
the page down by up to 24rem, scrolls a second time inside the page, and on a phone leaves a cramped panel between
the field above and the fields below. The interaction rules allowed a modal only for a short task a page asks for
by name; picking a row from a table to compare is that.

## Decision

- `fr-picker` opens a table of two or more columns in `fr-modal` with `size="sheet"`: a full-screen sheet on a
  phone, a tall 48rem panel beyond it. The search box, the sortable header, the rows and their reasons are the same
  as before, so the combobox-over-grid ARIA, `searched`, `sorted`, `loadMore`, `committed` and `cancelled` do not change.
  The modal is named by the field's label.
- A picker of one column is a short list of names and stays inline, as 0054 described.
- `presentation` (`auto` by default, `modal` or `inline`) overrides the choice. No caller needs it today.
- Opening moves focus to the search box. A pick, Escape or the close button closes the modal and returns focus to the
  trigger; Escape and the close button also fire `cancelled`.
- Because the choice is made inside `fr-picker`, every table picker (spell, feat, item, ancestry, class, archetype,
  the generic table picker and the option picker) changes at once with no edit to a feature.

## Consequences

- Interaction rule 2 in `ui.md` gains this third `fr-modal` use.
- `fr-modal` gains `size` (`compact` by default).
- A spec that opens a multi-column picker finds the grid inside a `<dialog>`.
