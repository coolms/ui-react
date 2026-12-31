# Changelog

All notable changes to `@coolms/ui-react` are listed here. Versions follow [semantic versioning](https://semver.org/).

## 0.1.0-alpha.71 (2026-12-31)

- The chat field keeps one corner at any height. With two lines and more the round Send stood over the edge of the field.
- `@coolms/ui-client` is 0.1.0-alpha.38, so an app that uses both installs one copy of it.
- Demo: on a phone the message field of an open conversation stands above the section bar, not under it.

## 0.1.0-alpha.70 (2026-12-30)

- The icons have the formatting of a short message, in the kit's stroke: `bold`, `italic`, `strikethrough`, `code`, `list-bulleted`, `list-numbered`, `quote`. The server's names `type-bold`, `type-italic`, `type-strikethrough`, `code`, `list-ul`, `list-ol` and `quote` draw them.
- `PaneToolbar`: an action that is off looks off, a destructive one too. Delete stayed in full red, and the others only turned a little greyer.
- `@coolms/ui-client` is 0.1.0-alpha.37, so an app that uses both installs one copy of it.

## 0.1.0-alpha.69 (2026-12-20)

- `@coolms/ui-client` is 0.1.0-alpha.29 (the editor's frame message to leave for an address of the site; nothing here changes), so an app that uses both installs one copy of it.

## 0.1.0-alpha.68 (2026-12-20)

- The icons have `link`, a chain, in the kit's stroke; the server's names `link` and `link-45deg` draw it. The chat's formatting bar takes it for Link.
- `Composer` with `sendInField` draws Send inside the field always, disabled while there is nothing to send (it was drawn only while there was something).

## 0.1.0-alpha.67 (2026-12-19)

- `@coolms/ui-client` is 0.1.0-alpha.28 (a save that succeeds ends in Read; nothing here changes), so an app that uses both installs one copy of it.

## 0.1.0-alpha.66 (2026-12-19)

- `@coolms/ui-client` is 0.1.0-alpha.27 (it adds the page pinch and the view-only line; nothing here changes), so an app that uses both installs one copy of it.

## 0.1.0-alpha.65 (2026-12-17)

A person with no name.

- `Avatar` takes the person's `address`: with no letter in the name, the initials come from it ("ada.lovelace@" gives AL). It is never shown or said.
- With no letter in either, the avatar shows the plain person icon in the person's own tint, no longer "?". The accessible name is as before.
- `initialsOf` is `@coolms/ui-client`'s, exported from here as before; it takes the address as its second argument. `@coolms/ui-client` is 0.1.0-alpha.25.

## 0.1.0-alpha.64 (2026-12-17)

The colours of file kinds.

- The tokens at design-tokens v0.47.0: `--cms-filetype-word`, `--cms-filetype-spreadsheet`, `--cms-filetype-presentation` and `--cms-filetype-pdf`, light and dark. No other token's value changes.

## 0.1.0-alpha.63 (2026-12-17)

A chat `Composer` can hold the caller's own field.

- `Composer`: `field`, a chat composer's own field in place of its text box, an editor for one. The composer gives it the box, grows with it to `maxRows`, then scrolls it.

## 0.1.0-alpha.62 (2026-12-17)

`Composer` can leave Enter to a new line and send on Ctrl/Cmd+Enter.

- `Composer`: `enterSends`, whether Enter alone sends (by default in a chat composer, as before); without it Enter starts a new line and Ctrl/Cmd+Enter sends. `sendTitle` is what Send says under the pointer, its key for one.
- vite 6.4.5 to 6.4.6 in the lockfile (an advisory about its development server; the build is the same).

## 0.1.0-alpha.61 (2026-12-16)

`DayChooser`, one button that adds one of the offered days; an empty `PeriodField` opens near the host's day; on ui-client 0.1.0-alpha.23; the contract at design-tokens v0.46.0.

- `DayChooser` (new): a button the host names ("Skip a date") that opens the period picker's one-month calendar on `opensOn`, else today in the person's zone. The host's `offered(month)` gives the days for each month shown, asked again on every month move; while reading it says so and offers none; a month it cannot read says the days could not be read, never that there are none. Offered days are marked, the others refused by a press and the keyboard. Pressing an offered day calls `onChoose`, closes, and returns the focus to the button.
- `PeriodField`: `opensOn`; an empty field's picker opens on that day's month, else today in the person's zone, never on 1970.
- The pickers' panel placement is one shared hook.
- semver 6.3.1 to 6.3.2 in the lockfile (an advisory, moderate).
- The contract at design-tokens v0.46.0 (components contract 0.34.0). No token value changes.
- `@coolms/ui-client` moves to 0.1.0-alpha.23.

## 0.1.0-alpha.60 (2026-12-15)

`ZoomSurface` fits a picture whole and takes the viewer bar's zoom steps, on ui-client 0.1.0-alpha.22; the contract at design-tokens v0.45.0.

- `fit`: 'width' (the default, unchanged) fills the box's width, for a document page; 'whole' shows all of a picture and never enlarges it past its own size.
- `controls` (`ZoomControls`): `zoom('in' | 'out' | 'actual' | 'width' | 'fit')` on the same zoom as the gestures, a step of `ZOOM_STEP` (1.25) about the box's centre, kept between the fit and the largest; `onScale` reports each change.
- Another content or another fit opens afresh at its fit; the same content keeps its view across a resize.
- The contract at design-tokens v0.45.0 (components contract 0.33.0, the fit per content). No token value changes.
- `@coolms/ui-client` moves to 0.1.0-alpha.22.

## 0.1.0-alpha.59 (2026-12-15)

`ZoomSurface`: pinch, pan and double tap on a viewer's content alone, on ui-client 0.1.0-alpha.21's zoom core; the contract at design-tokens v0.44.0.

- `ZoomSurface` wraps a viewer's content (an image, a page). One finger pans, two pinch about the point between them, a double tap zooms in at the point and back to fit. Only its own area takes the gestures; the page's zoom stays everywhere else. A trackpad pinch (a wheel with Ctrl) zooms it and never the page.
- A plain wheel and the keys (arrows, PageUp, PageDown, Home, End) move a page taller than its box; at the content's edge the page scrolls on. A wheel that counts in lines or pages moves as far as one in pixels. The area takes the focus and is named by its `label`.
- Text stays selectable at rest; selection is held only during a gesture.
- While zoomed it holds the gestures, so the file viewer's swipe between files waits until it is back at fit. `onZoomed` and `onScale` tell the host.
- The contract at design-tokens v0.44.0 (components contract 0.32.0, the file viewer's zoom). No token value changes.
- `@coolms/ui-client` moves to 0.1.0-alpha.21.

## 0.1.0-alpha.58 (2026-12-15)

The file viewer's top bar names the file alone; the contract at design-tokens v0.43.0.

- `FileViewer`: Close, then the file's name, with no type badge before it, at every width. The `badge` prop is optional and ignored (deprecated). The attachment strip keeps each file's type badge.
- The contract at design-tokens v0.43.0 (components contract 0.31.0). No token value changes.
- `@coolms/ui-client` moves to 0.1.0-alpha.20.

## 0.1.0-alpha.57 (2026-12-15)

The period field on ui-client 0.1.0-alpha.18's core, the one copy the web and the app now share.

- `PeriodField` takes the profile's words as the core does: `words.to` joins a numeric profile's two ends ("2026-11-09 to 2026-11-11", no arrow) and `words.months` names the months; a moved start keeps the period's length.
- The README's table of components names the period field and its states.
- `@coolms/ui-client` moves to 0.1.0-alpha.18.

## 0.1.0-alpha.56 (2026-12-15)

The period field, on ui-client 0.1.0-alpha.16's period core; the contract at design-tokens v0.42.0.

- `PeriodField`: one field for when something happens, in place of a first and last day and their times. It reads the period in the person's profile formats ("9-11 Nov 2026"; both dates and times, joined by an arrow, when it spans days), never the device's locale, and speaks it apart ("9 to 11 Nov 2026"). Pressing it opens one picker, drawn in the page's body and placed against the field (above it when there is no room below; a sheet at the foot on a phone): the first and last day on one month's grid, walked by the arrows, PageUp/PageDown, Home/End, Enter and Space; All day as a switch; the start and end times beside, typed in the profile's 12 or 24 hour form. A refused time or an end before its start is said in a sentence, and Done then chooses nothing. Escape and a press outside cancel with the value unchanged.
- `Toggle` is a 44px target on a touch screen: its button grows, transparent, and its track is drawn as before.
- The contract and tokens at design-tokens v0.42.0 (components contract 0.30.0: `period-field`). No token value changes.
- `@coolms/ui-client` moves to 0.1.0-alpha.16 (the period core).

## 0.1.0-alpha.55 (2026-12-14)

The split button, on ui-client 0.1.0-alpha.12's core; the contract at design-tokens v0.41.0.

- `SplitButton`: one primary action and, joined to it, an arrow opening the further actions (none, a plain button). The primary is always one press; refused (`disabledReason`), it stays pressable, aria-disabled, and hands its reason to `onRefused`; busy, it keeps its place. In the kit's menu every item is reached by the arrows, Home, End and type-ahead, and a disabled one shows its reason under its label: choosing it says the reason and the menu stays open. Choosing returns the focus to the primary; Escape and a press outside return it to the arrow. Contract component `split-button`: default, with-menu, open, primary-refused, item-refused, busy.
- The contract and tokens at design-tokens v0.41.0 (components contract 0.29.0). The token file gains `--cms-selection-bg`, `--cms-canvas-text-muted` and `--cms-code-inline-bg`; no value the kit uses changes.
- `@coolms/ui-client` moves to 0.1.0-alpha.12 (the split button and editor shell cores; the session core since alpha.11).

## 0.1.0-alpha.54 (2026-12-13)

The screen shell's floating button as every phone section's, a one-row bar for an open conversation, and ui-client 0.1.0-alpha.5.

- `ScreenShell`: a second press on the floating button closes the menu it opened (the press outside closed it first, and the click opened it again); the next press opens it.
- `ScreenShell` takes `titleLeading`, drawn just before the title on the bar (an open conversation's avatar), and `actions`, the open item's own icon actions at the row's end before the shell's icons (a conversation's Call), so an item's screen is one row.
- `@coolms/ui-client` moves to 0.1.0-alpha.5 (its entry answers require too; it adds the paste and drafts cores).

## 0.1.0-alpha.53 (2026-12-13)

The chat composer drawn from `@coolms/ui-client`'s composer core, growing with what is written, and Send inside the field on a phone.

- `Composer` decides with ui-client's composer core (`@coolms/ui-client` 0.1.0-alpha.3, a dependency now): in a chat composer Enter and Ctrl/Cmd+Enter send and Shift or Alt with Enter starts a new line; in a reply box Enter is a new line and Ctrl/Cmd+Enter sends (new); nothing sends while an input method composes. Send is offered by the core's rule when the caller gives no `canSend`.
- A chat field grows with what is written, from its measured height, to `maxRows` (5 by default), then scrolls.
- `sendInField`: a chat composer's Send drawn inside the field at its end, only while there is something to send; the field takes the rest of the row (a phone's composer).

## 0.1.0-alpha.52 (2026-12-12)

A chat composer that can be disabled, carries what goes above its field, and draws its caller's attach menu.

- `Composer`: `disabled` turns the field and Send off, and neither Enter nor a submit sends. `children` is drawn inside the composer above its field (a quoted message, the files chosen for the message). `inputRef` hands over the field, to move the focus to it. `className` sits beside the kit's classes. `leading` is now drawn by a chat composer too, before its field (an attach menu); with `onAttach` as well, both are drawn, `leading` first. Each one left out draws what alpha.51 draws.

## 0.1.0-alpha.51 (2026-12-11)

Icons for a read-only folder's lock, a message's React and its Pin; the message input's focus is its edge, not a ring.

- `Icon`: `lock` (a folder the person may read but not change), `smile` (a message's React) and `pin` (Pin), read from the server's `lock`, `lock-fill`, `emoji-smile`, `pin`, `pin-angle` and `pin-fill`.
- `Composer`: no focus ring on the message input. While its text has the focus, its edge (in a reply, the box's) is `--cms-border-input-focus` at the width it has at rest, as the components contract says. Every other field keeps its ring.

## 0.1.0-alpha.50 (2026-12-09)

A file's tile, drawn from the kind the server gave it.

- `FileTile`: a quiet skeleton while the preview loads, the preview once loaded, otherwise the icon of the file's kind on a light ground with the extension at the foot (`extensionLabel`, shown only). A preview that fails shows the icon, says the host's "Preview unavailable" as the tooltip and calls `onPreviewError` once; never the browser's broken picture.
- Icons for the file-kind table's icon ids: `file-blank`, `file-pdf`, `file-word`, `file-spreadsheet`, `file-presentation`, `file-template`, `file-image`, `file-archive`, `file-audio`, `file-video`, `file-email`; text and documents draw `file`, code `file-code`. `FILE_KIND_ICONS` (from `icons.json`'s `fileKinds`) and `iconForFileKind` map an id to the kit's icon, an unknown id to the blank file.

## 0.1.0-alpha.49 (2026-12-08)

A pointer press on a password eye keeps the caret and the selection where they were when the field had the focus.

- `TextField` and `SignInForm`: when the field already had the focus, a pointer press on its eye gives back the field's selection (start, end and direction) after the field is shown or hidden. When the focus was elsewhere, the field takes it with the caret at the end, as before. A key press on the eye keeps the focus on the eye.
- The text check reads every visible string in code, composed ones included, and the package description; comments and docs are ASCII and say what the code does.

## 0.1.0-alpha.48 (2026-12-07)

The sign-in form's password has the eye a password field has, and a pointer press on either eye leaves the typing in its field.

- `SignInForm`: the show button is the same eye as `TextField`'s reveal, an `eye` or `eye-off` icon named by what a press does next ("Show password", "Hide password" by default), with `aria-controls` and no `aria-pressed`. It is drawn as the field's eye is: as tall as the field, muted ink, its focus ring inside it.
- `TextField` and `SignInForm`: a pointer press on the eye takes no focus; the field the eye controls has it after, with the caret at the end, even when another field had it before. A key press on the eye keeps the focus on the eye.

## 0.1.0-alpha.47 (2026-12-06)

A phone toast sits above a floating primary as well as the section bar.

- At phone width a toast also sits above a screen's floating primary when one is shown, so it never covers that button. A host with a floating button of its own lifts the toast by setting `--toast-lift`.

## 0.1.0-alpha.46 (2026-12-06)

A menu says a reason its refused items share once, at its top; labels keep one line; a phone toast sits above the section bar.

- `ContextMenu`: a reason given by every refused item (two or more) is said once, at the top of the menu, and the items are only dimmed; reasons that differ, or a lone one, go on a line of their own under the item's label. A refused item's label and icon are dimmed and its reason stays legible.
- `ContextMenu`: an item's label keeps one line, never wrapped word by word; it is clipped only where the screen is narrower than it, and its icon stays centred on its words. The menu is never wider than the screen.
- At phone width a toast sits above the bottom section bar, never over it.

## 0.1.0-alpha.45 (2026-12-05)

No purple meta tone and no blue tone left in the kit, and a context menu can open upwards from its point.

- The purple meta tone is used nowhere: a field's pinned line is in the muted text colour, and an avatar's offline presence dot is a neutral grey (`--cms-border-control`). A test fails on any `--cms-meta-*` in the kit's sources.
- The blue tone is used nowhere: an informational toast is grey (its stripe `--cms-border-strong`, its glyph `--cms-text-muted`). A test fails on any `--cms-primary-*` or `--cms-info-*` in the kit's sources.
- The demo page's state labels are in the muted text colour, not the meta tone, and the meta check reads the demo's sources too.
- `ContextMenu` takes `corner`: `bottom-right` puts the menu's bottom right corner at `at`, so a menu opens upwards from a button at the bottom right (a floating one). The default, `top-left`, is as before.

## 0.1.0-alpha.44 (2026-12-03)

A list row's time in the muted text colour.

- `List`: a row's time or date is in the muted text colour, as its secondary line is, no longer in the purple meta colour. (#177)

## 0.1.0-alpha.43 (2026-12-03)

The pane toolbar's primary in the accent, and the icons as one data file every host draws them from.

- `PaneToolbar`: the row's primary (a folder's Upload) is drawn in the accent, as a section header's primary is, and keeps it with its label hidden. Every pane whose row declares a primary follows. (#172)
- The icons' drawings and the server's names for them are one data file, `src/components/icons.json`, exported as `@coolms/ui-react/icons.json`: the source every host draws the icons from, the mobile app included. `Icon`, `NamedIcon` and `BOOTSTRAP_ICONS` read it, and every icon draws as before. (#173)
- The server names `inbox` and `bell` draw the kit's inbox and bell: an empty mail list's and an empty notifications list's icons. (#173)

## 0.1.0-alpha.42 (2026-12-03)

One empty state in two sizes, from design-tokens v0.37.0's state tokens.

- `State`: two sizes set by placement. `page` (a pane or a page) fills the free area it stands in and is centred both ways there, with no least height; its icon (32px), title, one line (at most `state-measure`), at most one action and their gaps read the `state-*` tokens. `block` (a section inside a card) is one muted line aligned with the card's text: no icon or glyph, no description, its action a quiet link beside it, an error's line in the danger colour. A state that names no placement is a page's. (#164)
- `EmptyState`, and every `List` with no rows, draw the same page state; the old `.cms-empty` rules are gone. `List` gains `emptyIcon` and `EmptyState` gains `icon`, drawn above the title as `State` draws it. (#164) (#165)
- `FilePicker`: its listing's loading, error, denied and empty states are its pane's (page). (#164)
- Design tokens v0.37.0 (components contract 0.28.0) in the kit's token file and contract copy. (#164)

Not in the package: every GitHub Action in CI is pinned by its full commit SHA, the release in a comment (#163).

## 0.1.0-alpha.41 (2026-12-03)

Tagged, not published. Its changes are released as 0.1.0-alpha.42.

## 0.1.0-alpha.40 (2026-12-03)

A password field can show what is typed, and a host can tell the browser what may fill a field.

- `TextField`: `reveal: { show, hide }` draws an eye at a password field's end that shows the typed text and hides it again, keeping the value. It names the field it controls, and its name says what a press does next, so it carries no pressed state. It is as wide as the field is high (a full touch target under a coarse pointer), and the field's text keeps clear of it. It is not drawn on a field that is not a password, on one that is read-only or pinned, or without its two names. (#159)
- `TextField`: `autoComplete` is passed to the input as given, so a host can follow a server's `new-password`. (#159)
- `Icon`: `eye` and `eye-off`, read from the server's `eye` and `eye-slash`. (#159)

## 0.1.0-alpha.39 (2026-12-02)

A refused phone action says why on a press, and an avatar for no one shows no letters.

- `ScreenShell`: the phone screen's primary action can be refused (`offer`, as `SectionHeader`'s primary). It stays drawn, greyed as a whole by a surface wash, and never runs. Its reason is its description, shown above it on a press, keyboard focus and hover with a fine pointer; Escape hides it. A primary the server does not offer is not drawn. (#154)
- `Avatar`: `placeholder` marks a name that is the host's words for no one ("No recipient yet", "No sender", a call's status). It draws the neutral person icon, never initials of those words, which stay its accessible name. `MailRow` passes it as `fromPlaceholder`, `IncomingCall` as `namePlaceholder`. (#155)

Not in the package: the button-radius test lets a button's own `::before` or `::after` inherit its radius (#154). The demo's shell has a refused-primary screen (#154).

## 0.1.0-alpha.38 (2026-12-02)

An action that cannot run says why on hover, on keyboard focus and on a press, and Escape hides that.

- `SectionHeader`: a refused action (the primary or a secondary) draws its reason instead of a native title, which only a mouse hover shows. The reason shows on hover with a fine pointer, on keyboard focus and after a press. It is the action's description, centred under the action and moved only as far as keeps it inside the header row, never wider than the row. A refused secondary is named by its label alone, and its reason keeps full contrast. (#149)
- `SectionHeader` and `PaneToolbar`: Escape hides a drawn reason whichever of hover, focus or a press showed it, until the pointer and the focus have left the action; a press shows it again (WCAG 1.4.13). (#149)

Not in the package: ws 8.23.1 in the lockfile clears GHSA-37g9-w4hg-h9qr; it is a development dependency only (#150). The demo's headers screen has a head in a real pane whose actions are refused (#149).

## 0.1.0-alpha.37 (2026-12-01)

A list flung to its end on a phone stays there.

- `ScreenShell`: the bar steps out only while the list's position stays in reach without it. A list longer than its box by less than the bar's height (about one row) used to snap back to its top after a fast fling. The bar collapsed, the box grew by the bar's height, and nothing was left to scroll. Such a list now keeps its bar. At the end of a long list the bar stays rather than pulling the list back. (#145)

Not in the package: the layout check flings each shell screen's list to its end (one row too long, or as long as it is) and finds any that does not stay there (#145). CI jobs time out at about twice their usual time, and a newer push cancels the run it supersedes (#144).

## 0.1.0-alpha.36 (2026-11-29)

Header and toolbar actions give way in steps, and only the last reaches More; an avatar for a person with no name says the host's label; design tokens v0.36.0.

- `SectionHeader` takes `secondary` (`SectionAction[]`): the section's other actions as quiet buttons in row 1 while they fit, by their icon and `overflow`. `more` (menu items) is still read for one release, as secondary actions. Row 1 is left to right: the secondary actions (a single menu-only one among them, last), the primary, the last action on the right, then More. (#140)
- `SectionHeader` is measured on its own width, and again once the web fonts are in, and gives way in the contract's order:
  1. the description hides;
  2. the chips said elsewhere hide;
  3. the secondary actions drop their labels, one by one (a single menu-only button's first);
  4. the primary drops its label, keeping its colour;
  5. the secondary actions move into More;
  6. the primary moves into More;
  7. only then is the title cut, down to 64px;
  8. last, the chips that are the only place their fact appears are cut.

  `description` and `meta` (`SectionMeta[]`) are new. Its actions are one toolbar named by the title. (#140)
- `PaneToolbar` takes `primary` on an action: it keeps its label longest and goes behind More last. (#140)
- Both: More never holds one action. The first move takes two, or one beside a menu-only action; where only one could go, it stays as its icon. More's menu lists the primary first, then the actions that gave way, then the menu-only ones. (#140)
- Both: an action is a 44px touch target where the pointer is coarse, at any width. A desktop browser in a narrow window keeps desktop-size buttons, so a row gives way the same at 768px as at 1440px. (#140)
- `Avatar` has `unnamedLabel`: the host's words for a person with no name to show ("No name"), the avatar's accessible name for a blank name, with any presence after it. Left out, "?" as before. (#139)
- Design tokens v0.36.0 (contract 0.26.0). The contract's fixture `contract/fixtures/header-give-way.json` (served heads and the row each draws at each width) is pinned with the tokens and runs against `SectionHeader`. (#140)

Not in the package: the layout check finds any part of a row of actions past its own row's edge, reads touch from the pointer, and with `--pointer=fine` reads every width with a mouse (#140).

## 0.1.0-alpha.35 (2026-11-27)

A column's head stays at the top while its list scrolls.

- `Column` is new: a head that stays at the top (a section header, a pane toolbar, a list's head) and a body that is the column's one scroll region, filling the rest of its height, as the components contract's grid asks. The host gets the scroll region itself: `scrollRef`, `onScroll` and `bodyProps`, for a list that reads more as the person nears its end. (#135)
- A pane of `SplitPanes` lays its content out as a column at every width, so a `Column` in it fills its height; content that is not a `Column` scrolls with the pane as before. (#135)
- In a screen shell (a phone) the shell's bar is the head that stays and its content the one scroll region, which pull to refresh reads, so a `Column` there grows with its list. (#135)

Not in the package: the kit's checks find a dash used as a separator in its words (`check:ui-text`, a list of grandfathered texts that may only shrink, empty today) (#136); the layout check measures a page only once its stylesheets are in, and finds a `Column` whose head moves when its list scrolls (#135).

## 0.1.0-alpha.34 (2026-11-27)

An avatar with no letter to show says "?", and its tint can come from a stable id.

- `Avatar` shows "?" when its name gives no letter (no name, a blank one, or one of signs only), never a letter of an identifier passed for a name. With no name, or a blank one, its accessible name is "?" too, with the presence or connection after it as before. (#132)
- `Avatar` has `tintSeed`: what its tint is chosen from, an id that stays the same (a user's, a conversation's). Left out, the name, as before. (#132)

## 0.1.0-alpha.33 (2026-11-25)

A list's filter is one menu button, the second row's label one step under the section's title, and design tokens v0.32.0.

**Breaking.** `FilterChips` and `ScreenShell`'s `filters` are gone, with `FilterChipsProps`: a list's filter is one menu button now. Draw `ListHead` (or `FilterMenu`) where `FilterChips` was, and give `ScreenShell` `filter` in place of `filters` (`value` for `selected`, `onChange` for `onSelect`, and `defaultValue`, the choice that shows every row).

- `FilterMenu` is new: the components contract's `filter-menu`. On the default choice an icon only, the funnel; on any other choice that choice's name and a chevron in the accent, so a filtered list never looks like one with rows missing. Its menu is a single choice with a mark on the current one: Enter, Space and Down open it at the current choice, Up at the last; a second press closes it; choosing the current one changes nothing. `iconOnly` keeps the funnel, in the accent, for a bar whose title says the choice. With fewer than two choices nothing is drawn, and a value that names no choice reads as the default one and says so once, by `onChange`; while there are no choices at all they are not known yet, and nothing is said. The accessible name is the label and the choice ("Show: All"); `labels.name` gives the pattern in another language.
- `ListHead` is new: a list's second row, the header row's height. What leads (a select-all box), the list's name (title-sm, semibold: one step under the section title) on one line, cut with an ellipsis, its whole text as its title, then the filter at the end, which keeps its place and its width (a choice's name is cut only past 176px).
- `ScreenShell` has `filter`: an icon in the bar, after the search and before More, and no row of its own. On a choice other than the default the icon takes the accent and the title reads the place's name and the choice's ("Inbox", a middle dot, "Unread"): the name is cut first, and with under 24px of it left it and its dot are not drawn, so the title is the choice alone; then the choice is cut; Back's name still gives way before both. No icon drops. Where the bar with the filter in it leaves the title less than its least (64px of the place's name, or all of a shorter one, and the choice's name whole while filtered) and More is drawn for other actions, the filter moves into More: a single choice under its label, after the other actions; More then takes the accent, and says the choice in its name, while the filter is not the default one. One width of the bar always has one answer, and the filter comes back when the width allows it. A choice that moves it gives the focus to where it then is. The bar does not step out of view while the filter's menu is open.
- `ContextMenu` items may be `checked` (true or false): each is then a `menuitemradio` with `aria-checked`, the current one with a check mark, and the menu opens with it focused. `focus` may be `current`, the default: the current choice, or the first item where there is none, as before. Items may carry a `group`: those of one group are drawn under its name, after a line (`role="group"`).
- The `funnel` icon draws as the kit's new `funnel` glyph.
- The design-tokens copy is v0.32.0: the components contract 0.22.0, with `filter-menu` in place of `filter-chips`, the screen shell's filter, the second row's label one step under the section's title, and a filtered title that never starts with its dot.

## 0.1.0-alpha.32 (2026-11-25)

The phone screen shell's More, Back's name giving way before the title, and design tokens v0.31.0.

- In the screen shell's bar Back's parent name gives way before the title, down to Back's icon, as the contract says; it kept its width while the title was cut. A name with no room for a readable piece (24px) is not drawn at all; it stays Back's accessible name.
- `ScreenShell` has More: `more` (the entries the section header shows under its own, in the tree's order) and `moreLabel`. More is an icon button in the bar, after the section's search and before the shell's own icons, opening the context menu with them; an action the server says cannot run now stays, with its sentence. With no entry shown there is no More, and while the section's search is open it gives way. The bar does not step out of view while the menu is open.
- The design-tokens copy is v0.31.0: the components contract 0.21.0, the phone screen shell's `with-more`.

## 0.1.0-alpha.31 (2026-11-24)

The splitter, quiet and menu buttons, one control radius, no empty menus, filter chips that wrap whole, hover only where hover exists on a touch screen, and design tokens v0.30.0.

- `Splitter` is new: the components contract's `splitter`, the one handle between two columns. An 8px strip that draws nothing at rest, the accent line on hover and while dragged, and one line in the focus ring's colour with keyboard focus (no ring around the strip), with a col-resize pointer. A drag moves the leading column within `min` and `max`; on release the width is remembered on the device under `storageKey` (in `localStorage`, every read and write guarded, so it works without storage) and read back, within today's limits, the next time it is drawn; a double-click puts it back to `default` and forgets it. It is a focusable separator (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`, named by `label`): Left and Right move it by `step` (16 by default, Shift 64), Home and End take it to its limits, and each key is remembered as a release is. `onChange(width, done)` reports each move. A width the host keeps that today's limits move (a minimum measured since) is handed back once, as `onChange(width, true)`.
- `SplitPanes` draws the kit's `Splitter` between its panes instead of a splitter of its own, with the same limits (each pane's own, and what leaves the last pane `lastMin`). The new `storageKey` lets the device remember the widths itself, one key per split (`${storageKey}:0`, `${storageKey}:1`); `sizes` and `onResize` work as before. Enter on a splitter no longer puts the pane back to its default width; a double-click does.
- `PaneToolbar` actions may carry `entries`, the action node's children: the action is then a menu button (`aria-haspopup="menu"`, `aria-expanded`, a chevron after it) that opens the context menu with its entries, each with its own state (disabled with its reason, danger), and choosing one says the entry's id. An action whose `entries` is empty is not drawn at all, so no empty menu is ever opened; one that is itself disabled keeps its reason and does not open. Menu buttons give way as any other action: their label hides, and behind More actions choosing one opens its entries there.
- `PaneToolbar`'s buttons are the contract's quiet buttons throughout: an action's and More's hover background is the button hover (`--cms-btn-hover-bg`).
- Every button the kit styles has the same corners, `--cms-radius-control`, whatever its style and size: `.cms-button`, icon buttons, the section head's More, the round Send (now a rounded square), the viewer's buttons and its previous and next, the call bar's buttons, the file picker's selection toggle and breadcrumbs, and the rest. The split primary's halves keep square corners where they join. Filter chips stay pills, the call buttons' discs stay circles, and the screen shell's floating primary stays the circle its contract draws.
- `SectionHeader` draws a plain primary, with no menu half, when its menu has no entry to show (empty, or every entry not offered).
- `FilterChips` never scroll sideways or fade at an edge any more: the group keeps its whole width beside what its row holds, and where it does not fit there it goes on its own line below (in a row that wraps), its chips wrapping onto the next line in turn, each chip whole, as the contract's `filter-chips` now says. The arrow keys move between them as before. The screen shell's filter row no longer scrolls sideways either.
- The `hash` icon (the number sign, for browsing channels) draws as the kit's new `hash` glyph.
- `Button` has the contract's `quiet` variant, an action bar's button: no border and no fill at rest, the button hover (`--cms-btn-hover-bg`) under the pointer.
- `ScreenShell` draws no floating primary when its menu has no entry to show (empty, or every entry not offered), so no empty menu is ever opened.
- List rows on a touch screen: a row's hover tint, and the mail row's checkbox in the avatar's place on hover, apply only where hover exists (`(hover: hover) and (pointer: fine)`); the checkbox shows on keyboard focus (`:focus-visible`), not on focus from a tap; so with nothing selected a touch screen shows every avatar, and a deselected row goes back to its avatar. The same holds for the icon buttons, the screen shell's Back, filter chips and the pane toolbar's actions, More and tooltip: their hover applies only where hover exists, so a tap leaves no tint or tooltip behind. The demo has a phone mailbox (`#shell/mail`) with rows to select and Compose floating over the list's end.
- The design-tokens copy is v0.30.0: the components contract with the quiet button, one control radius and the `splitter`, and the icon contract with `hash`. The kit declares the quiet state and the splitter.

## 0.1.0-alpha.30 (2026-11-24)

The section head, the file picker restarting on a page link no longer valid, the mail row's avatar checkbox, and design tokens v0.24.0.

- `SectionHeader` draws the components contract's `section-header` (design tokens v0.23.0, contract 0.16.0): the head of a section from tablet width up. Row 1: the declared title, then the primary action (icon and label, always shown; a split button with a menu when it has entries) and More for the section's other actions, a refused one kept with the server's reason. Row 2: the context (a mailbox card, filters, breadcrumbs), only when given. No divider lines; `fullWidth` spans a one-column page.
- `FilePicker` restarts a folder whose page link is no longer valid (contract 0.15.0, `file-picker`): `list` throws the new `FilePickerRestart` for the server's declared problem (`/errors/page-link-invalid`, 409), and the picker reads the folder's first page again, once, the selection kept. A second restart before a next page is read is the error with Retry, so a server that keeps refusing cannot loop. Any other refusal is as before.
- `MailRow` carries the components contract's avatar checkbox (`list`, part avatar checkbox): with `check`, the avatar is the row's checkbox (`cms-mail-row__check`), shown as the checkbox while the pointer is over the row or the focus is within it, while `selecting` and while checked; a real checkbox named by `check.label`, whose click, tap or Space calls `check.onCheck` with Shift and Ctrl/Cmd and never opens the row. The row is now a container (`cms-mail-row`, carrying is-unread, is-selected, is-selecting, is-checked) holding the open button (`cms-mail-row__open`, aria-current when selected). Without `check`, the avatar alone, as before.
- `MailRow`'s unread dot never shrinks beside a long subject.
- Design tokens v0.24.0 (icon contract 0.9.0): the `plus-lg`, `gear` and `upload` icons draw as `plus`, the new `settings` glyph and `upload`.

## 0.1.0-alpha.29 (2026-11-23)

Filter chips on one line with a fade while more is past the edge; check:package in the release checks.

- `FilterChips` draws the components contract's `filter-chips` entry (design tokens v0.20.0, contract 0.13.0): chips that do not fit stay on one line and scroll sideways, the scrollbar hidden; the clipped edge fades at the start and at the end only while there is more past it, measured from the scroll; a chip reached by key, or chosen while partly clipped, scrolls fully into view. Before, the chips wrapped onto more lines.
- Design tokens v0.20.0.

- `check:package`, in `verify` after `check:types-resolution`: the package as it would be published (packed without scripts), read by Are The Types Wrong (`@arethetypeswrong/cli`, its esm-only profile, the three stylesheet exports left out) and `publint` (strict); a problem either reports fails it. Both are dev dependencies, pinned.
- The repository url in `package.json` is the full git url (`git+https://`), as publint suggests.

## 0.1.0-alpha.28 (2026-11-23)

Declarations that resolve under node16 and nodenext.

- The published declarations resolve under `moduleResolution` `node16` and `nodenext`: the declaration build uses NodeNext, so every relative import in the `.d.ts` files carries its `.js` extension. Before, an ESM project with nodenext resolution got every export as `any` (#53).
- `check:types-resolution`, in `verify`: the built package read by an ESM project with nodenext resolution and its declarations checked; any error, or an export that comes through as `any`, fails it.

## 0.1.0-alpha.27 (2026-11-23)

Design tokens v0.19.0: two icon names drawn for the workspace, and the empty pane's icon.

- `State`: the empty kind takes an optional `icon` (a name from the icon list, as the server's nodes give it), drawn above the title, decorative, 32px on a page and 24px elsewhere; a name the kit does not draw leaves no box.
- Design tokens v0.19.0: the icon list 0.8.0 names `chat-dots` and `folder2-open` for the workspace too, and the kit draws them as `chat` and `folder`; the components contract 0.12.0 (pane header row, list selection), with `settings-shell` not offered until a screen of the kit draws a settings layout.

## 0.1.0-alpha.26 (2026-11-23)

Mail rows back to three lines at every width, on design tokens v0.14.0.

- Design tokens v0.14.0 (#102): `--cms-list-row-height-three-line` (84px), and the `state` entry's optional icon and empty pane part.
- `MailRow` back to three lines at every width (the sender and the time; the subject, with the unread dot; the preview), at least `--cms-list-row-height-three-line` (84px): .875, .8125 and .75rem at line-height 1.5, 2px apart, 10px above and below. The compact density heights stay for the other lists. The two-line desktop row and the phone's own rule of alpha.25 are gone.

## 0.1.0-alpha.25 (2026-11-22)

Mail rows at the list density tokens: two lines from tablet width up, three on a phone.

- `MailRow` by the list density rule: from tablet width up two lines (the sender and the time; the subject, then the muted preview on one cut line) at `--cms-list-row-height-two-line`; on a phone three lines from `--cms-list-row-height-phone-two-line`. The row's height is the token's, its padding only centres it.

## 0.1.0-alpha.24 (2026-11-22)

Design tokens v0.13.0: the list density tokens, the list's density and columns parts, and the served icon list 0.7.0, every Workspace name in it drawn by the kit.

- Design tokens v0.13.0 (a3767861cd02baaf26980596179bab8815e7a66a), from v0.11.0: the list density tokens (`list-row-height` 40px and `list-row-height-two-line` 52px from tablet width up, `list-row-height-phone` 48px and `list-row-height-phone-two-line` 60px at phone width), the list contract's `density` and `columns` parts, and `contract/icons.json` 0.7.0 (111 names, 31 for the Workspace).
- `iconForName`: the names the Drive sections and the Chat composer trees add for the Workspace (icons list 0.7.0): `file-earmark-text` (file), `folder2` (folder), `images` (image) and `paperclip`.

## 0.1.0-alpha.23 (2026-11-21)

A tap that opens a view no longer folds the screen shell's bar.

- `ScreenShell` `bar-hidden`: a reader's input counts only for a scroll of the element it was aimed at (its target inside it, or a key aimed at the whole page). A tap that opens a view, such as a conversation that then scrolls to its latest message, no longer folds the bar.

## 0.1.0-alpha.22 (2026-11-21)

The screen shell's bar steps aside only for the reader's own scroll, never for a scroll the host makes, and never moves with motion when reduced motion is set.

- `ScreenShell` `bar-hidden`: only a scroll that follows the reader's own input (a wheel, a touch, a key, a press on a scrollbar) moves the bar. A scroll the host makes itself, such as a conversation opening at its latest message, keeps it in view.
- `ScreenShell`: the bar's show and hide never animate when the reader prefers reduced motion.

## 0.1.0-alpha.21 (2026-11-21)

The kit on design tokens v0.11.0 (contract 0.6.0, with the served icon list): the screen shell steps its bar out of the way while scrolling down, one header at phone width, and the Workspace's served icon names.

- Tokens: the copy is design-tokens v0.11.0 (eea2e13), contract 0.6.0, and `contract/icons.json` is copied and pinned with it: the icon names the server's navigation trees use, each with the interfaces whose trees use it.
- `ScreenShell`: `bar-hidden` (contract 0.6.0). The bar and the filters step out of view while the content, or any pane in it that scrolls on its own, scrolls down past 48px, and come back on any scroll up, at the top, or when focus moves into the bar; never while searching, pulling or refreshing. `barHidden` hands the decision to the host. Collapsed rather than removed, so focus can still reach the bar.
- `AppShell` at phone width: while a screen shell is drawn in it, its own top bar gives way, so the screen's bar is the only header (contract 0.6.0: one header at phone width). A host no longer needs its own rule for it.
- `iconForName`: the served names the Workspace's trees use since the Chat and Drive trees: `arrow-left` (chevron-left), `pencil-square` (pencil), `cloud-upload` (the new `upload` icon), `people` (the new `users` icon), `file-earmark-word` and `file-earmark-spreadsheet` (file). A test reads `contract/icons.json` and fails, naming it, for any name listed for the Workspace that has no icon.
- `ScreenShell` / `usePull`: a pull starts only when every region that scrolls under the finger, up to the shell's content, is at its top. A list that scrolls in its own box inside the shell, scrolled down, takes a downward drag as its own scroll, not as a refresh.

## 0.1.0-alpha.20 (2026-11-20)

The server's icon names the folder menu and the image bar use, and a space kept for a name the kit does not know.

- `Icon`: `folder-plus`, `folder-x`, `user-check` and `user-x`, in the set's stroke style.
- `BOOTSTRAP_ICONS` / `iconForName`: `pencil` is `pencil`, `trash3` is `trash`, `folder-plus` and `folder-x` are themselves, `image` is `image`, `person-check` is `user-check`, and `person-x` is `user-x`.
- `NamedIcon` (new): a server's icon by its name, 18px by default, for a row of items. A name the table does not hold draws an empty space of the same size, so the labels beside it line up, and says so once per name in the console outside production. No name draws nothing.

## 0.1.0-alpha.19 (2026-11-20)

The screen shell at phone width, on design tokens 0.10.0 (contract 0.5.0).

- `ScreenShell` (contract `screen-shell`): one screen of a section at phone width. One bar: the section's navigation at its root, or Back named by the parent on a nested screen; the title; the section's search, then the shell's own icons (the bell, the avatar). Optional filter chips under it, exactly one selected. The content scrolls on its own and refreshes by a pull from its top (`onRefresh`, 64px); the primary action floats at the bottom right as one button or a menu of declared entries, and the content ends with room for it. While the section's search is open (`searching`), the bar is Close and the host's search field.
- `usePull`, `PULL_AT`, `usePullState`: the pull, shared; a `List` inside a shell draws it (state `pulled`) with the sync time, then the refreshing state.
- `List`: one row anatomy, flat on one surface with light separators, no border or card; a row may be `unread` (the title semibold) and carry a `count` under its meta.
- `Avatar`: `connection` (on one's own avatar, the live connection as its dot, said in words as its name and tooltip), `deleted` (a neutral person icon, never initials), and presence `busy`, drawn as away.
- Icons: `user`, a person.
- Tokens: the copy is design-tokens v0.10.0 (a075e93); only the components contract changed (the screen shell, its search part, the list's row and the avatar's states).

## 0.1.0-alpha.18 (2026-11-20)

A sender's own initials when a service sent on their behalf.

- `Avatar` / `initialsOf`: a trailing "via <service>" is left out before the initials are taken, so a message sent on someone's behalf shows the sender's own: "Valentina Zagnetova via LinkedIn" is VZ, not VL. Only a lowercase "via", as relays write it: "Maria Via Rossi" stays MR. Each initial is the word's first letter or digit, so a name in quotes ("'Anna Kowalska' via Partners") is AK.

## 0.1.0-alpha.17 (2026-11-19)

The pane toolbar always reaches More, and two icons of their own.

- `PaneToolbar`: More is always reached. In a row too narrow for its pinned actions and More, after the overflow, the pinned go behind More too, from the end of the row, and its menu lists them after the overflow; no action is cut off at the row's edge. One action alone goes behind More when no other can go with it and that alone lets the row fit (one keeping its label, without an icon).
- Icons: `envelope-open` draws an open envelope (`mail-open`), apart from `envelope`, and `clipboard` draws a clipboard (`copy`), so Show message and Copy source have their own icons.

## 0.1.0-alpha.16 (2026-11-19)

The design tokens 0.8.0 with their control heights, and the kit covering every entry of their contract 0.3.0.

- Tokens: the copy is design-tokens v0.8.0, with `--cms-control-height-sm` (32px), `-md` (40px; 44px on a coarse pointer) and `-lg` (44px). `tools/check-css.mjs` is its copy that keeps the coarse-pointer block.
- Control heights: a button, a text field and a select are `--cms-control-height-md`: 40px with a mouse, 44px on a touch screen, as the token says. A button's height is no longer set again by the window's width.
- `Notification`: one notification in a list (contract `notification`: unread, read, collapsed, expanded, with-action, row-action). Pressing the row reads it and follows only a row action the host can follow; a button action goes only from its button, after the text; the chevron opens the body and reads it.
- `FileViewer`: `state` draws loading, an error (Retry only when the caller gives it) or no preview (Download as its action) inside the content, the top bar staying; `editing.conflict` asks, above the editor, whether to overwrite the other version or keep both, and saves nothing on its own.
- `ContextMenu`: a refused or disabled item is described by its reason (`aria-describedby`), as the pane toolbar's disabled action is (contract `item-disabled`); an item's icon and words share one line.
- The kit declares `file-viewer`, `file-picker`, `pane-toolbar` and `notification` against the contract, state by state.
- `tools/check-layout.mjs`: below the desktop width the browser is a touch screen's (a coarse pointer, no hover), so a control's touch height is the one measured; the demo has a notifications screen.

## 0.1.0-alpha.15 (2026-11-18)

Resizable panes.

- `SplitPanes`: `sizes` gives the panes before the last a width, limits, a width to put back and a splitter's name; where every pane shows, a splitter is drawn after each. A splitter is a vertical separator with its width and limits, dragged by mouse, touch or pen, moved 16 px by the arrow keys, taken to its limits by Home and End, and put back by a double-click or Enter. `onResize` reports a move while it is dragged and once more when the drag or the key ends. The last pane is never narrower than `lastMin` (360 by default); as the window narrows the pane nearest it gives way first. Where fewer panes show, there is no splitter.
- `fitPanes(sizes, room, lastMin)`: the widths the panes take in a given room, as `SplitPanes` lays them out.

## 0.1.0-alpha.14 (2026-11-18)

Number, date and time fields, and a field of several lines, for forms the server declares.

- `TextField`: `type` adds `number`, `date`, `time` and `datetime-local`, native inputs, so a phone shows its own keyboard or picker and assistive technology reads them as what they are. The server's constraints are the input's own: `min`, `max`, `step`, `minLength`, `maxLength` and `required`. A number with a fractional or `any` step asks for the decimal keyboard. `locale` (the person's) is the input's language, and a read-only or pinned date or time is written out in it as the wall-clock value it is, with its ISO value in `data-value`; a value naming no real date or time is shown as given. While a date or time is edited, the device's picker shows the browser's own format.
- `writtenOut(type, value, locale)`: the same writing out, for a host.
- `TextArea`: several lines in the text field's frame and states, with `rows`, `minLength`, `maxLength`, `required` and `locale`.

## 0.1.0-alpha.13 (2026-11-17)

The viewer's side arrows say where they go, and the next one stands clear of the scrollbar.

- `FileViewer`: each side arrow's label (`siblings.previousLabel` / `nextLabel`) is also its tooltip, so the caller's words ("Next attachment: Receipt.pdf") show on hover. The next arrow stands 20px further in from the content's right edge, clear of the content's own vertical scrollbar.

## 0.1.0-alpha.12 (2026-11-16)

A disabled action's reason is read out with it, and a press shows it.

- `PaneToolbar`: a disabled action's reason describes it (`aria-describedby`), so it is read out with the action, and a press shows it as hover and focus do, until focus leaves or Escape. A press still runs nothing.

## 0.1.0-alpha.11 (2026-11-15)

Show original stays in More, and a toolbar's labels give way one by one.

- `PaneToolbar`: as the pane narrows, labels hide one by one, in the overflow order (lower priority first, a
  priority's actions together), then the pinned actions' from the end of the row; only once every label is hidden do
  actions go behind More, in the same order, never one alone. They come back in the reverse order. An action hiding its
  label keeps it as its tooltip. The row is marked `cms-pane-toolbar--labels-partly-hidden` between the two, the
  contract's new `labels-partly-hidden` state.
- `PaneToolbar`: the classes named as the contract names them. An action whose label is hidden is
  `cms-pane-toolbar__action--bare` (renamed `--icon` to `--bare`), and an action drawn without an icon is
  `cms-pane-toolbar__action--text`, the same in both kits.
- `PaneToolbar`: `overflow: 0` means menu only. The action is never drawn in the row, at any width, and always sits behind
  More, first in its menu. More is drawn for it even when it is alone. Its label takes no part in the giving way, and the
  rule that one action never goes behind More alone counts only the actions that could have stayed in the row.
- `Icon`: `file-code`, a file with code's angle brackets, for the server's `file-earmark-code` (Show original).

## 0.1.0-alpha.10 (2026-11-10)

The row of actions at the top of a pane, drawn from the server's action nodes.

- `ContextMenu` takes `focus`, the item focused as it opens; `PaneToolbar`'s More opens its menu on the last item with Up.
- `PaneToolbar`, the contract's `pane-toolbar`: the one row of actions at the top of a pane, the
  same height in every pane. It draws the actions it is given, as the server's action nodes give them (id, label, icon,
  group, overflow priority, danger, disabled), and says which was chosen by its id. As the pane narrows every label
  hides at once, then actions go behind More by their overflow priority, never one alone, a priority's actions together.
  One Tab stop, a status at the end.
- Icons `forward` and `refresh`.

## 0.1.0-alpha.9 (2026-11-09)

A quick reply that carries its own controls and decides when it may be sent.

- `Composer` takes `leading`, a quick reply's own controls at the start of its last row before Send, and `canSend`,
  which decides whether Send sends in place of the text being non-empty.

## 0.1.0-alpha.8 (2026-11-09)

Choosing files a person already has, and a file viewer that keeps to the screen.

- Added: `FilePicker`, for choosing files that already exist in the person's spaces, such as Drive, to attach them
  without downloading and uploading them again (contract component `file-picker`). The kit knows no API: the host
  gives the spaces, lists a folder page by page (`list(space, path, cursor?)`), and receives the chosen entries with
  the space and path each was chosen in.
  - The selection holds across folders and spaces; the footer counts all of it, and a chip lists it, with Remove and
    Clear.
  - An optional `budget` (`usedBytes`, `limitBytes`, `cost`) is counted here: what is left after the selection, and
    a file that would go over is disabled with the host's words for it. `disabledReason` adds the host's own reasons.
    Attach is disabled with nothing chosen and while over.
  - A listbox with aria-multiselectable: Up, Down, Home and End move, Enter opens a folder, Space ticks a file,
    Backspace goes up, Escape cancels. The breadcrumb is a navigation landmark. A page further is asked for near the
    end of the list.
  - Loading, empty and error with Retry through `State`; a folder the person may not open (`FilePickerDenied` from
    `list`) is denied in place, the dialog staying open.
  - A dialog of fixed height on a wide screen; the whole screen on a phone, its foot kept at the bottom.
  - `kit.contract.json` does not declare it yet: no released design-tokens version has the entry.
- Fixed: the file viewer is never wider than the screen. A viewer bar wider than a phone widened the whole overlay;
  now the overlay is one column the screen's width, and the bar scrolls sideways in its place, its controls centred
  while they fit.
- `Modal` takes `initialFocus`, what takes the focus on opening when it is not the body's first control, and
  `className`, for a component drawn in it that has a layout of its own.

## 0.1.0-alpha.7 (2026-11-08)

An icon of its own for the important folder.

- Added: the `important` icon, a marker shaped as a label's chevron, for a mail client's important folder. The bell
  stays for notifications alone. The demo's mail folders show it after Starred.

## 0.1.0-alpha.6 (2026-11-08)

A file opens over the page, and every place that waits, finds nothing or is refused says so in one way.

- Added: `FileViewer`, the overlay a file's adapter goes inside. It draws no file itself.
  - The top bar has Close, the type badge and the name, then the caller's actions (Download, Print, Open separately),
    in a menu on a phone. Edit is there only when the caller passes it.
  - Close leaves the viewer, asking the caller first when there is unsaved work; Done returns from editing.
    Escape closes only while viewing.
  - Focus starts on Close, stays among what is drawn, and returns to what opened the viewer. The page behind does not
    scroll.
  - Arrows, swipes and side buttons move through a set of files. A field, an editor, or anything marked
    `data-viewer-keys` or `data-viewer-gestures` keeps its keys and gestures. A key held with Ctrl, Cmd or Alt is left
    to the browser.
  - Plus, minus and 0 call `onZoom`. The viewer bar, thumbnails and strip hold what the adapter gives.
  - `download`, `print` and `open-separately` join the icons.
  - `kit.contract.json` does not declare it yet: design-tokens v0.7.1 has no entry for it.
- Added: `State`, for loading, empty, error and denied, at a page's, a card's or a line's size, with the caller's
  title, description and action. Loading shows nothing until `STATE_DELAY_MS` (the `state-delay` token) has passed.
  `elevation-required` is declared not offered, since this kit's clients never elevate.
- Changed: the kit is checked against design-tokens v0.7.1, from v0.7.0.

## 0.1.0-alpha.5 (2026-11-04)

A field is drawn once.

- Fixed: `SignInForm`'s inputs carried the class of a field's frame, `cms-field`, so their box (a border, a fixed
  44px height, padding and a background) fell on the frame of every `TextField`, `Select` and `Toggle` too: each field
  drew two boxes, and its help text ran over the next label. The sign-in inputs are now `cms-signin-form__input`, and
  the frame is a column of label, box and help only. A page that styled the sign-in inputs as `.cms-field` styles
  them as `.cms-signin-form__input`.

## 0.1.0-alpha.4 (2026-11-02)

The kit's words come from the app, and the composer leaves an input method's Enter alone.

- Added: every word a component says can be given in the app's language, English where it is not.
  - `labels` on `IncomingCall`, `CallPanel` and `CallBar` (`CallLabels`, defaults `CALL_LABELS`);
  - `labels` on `SignInForm` (`SignInLabels`, `SIGN_IN_LABELS`) and `MailRow` (`MailRowLabels`, `MAIL_ROW_LABELS`);
  - `railLabel` on `AppShell`, `readLabel` on `ChatBubble`, `attachLabel` on `Composer`, `closeLabel` on `Modal`
    and `ConfirmDialog`, `dismissLabel` on `Toast` and `retryLabel` on `ErrorBanner`.
  The words that name someone or something take it as an argument (`onCallWith(name)`), so a language can place it.
- Changed: `AppShell`'s main area is a column: a section in it can fill the height (`flex: 1`), and a lone child does.
- Fixed: `Composer` no longer sends on Enter while an input method is composing (`isComposing`, or the composing key
  229 on browsers that do not set it). Typing Chinese, Japanese or Korean, Enter confirms the text.

## 0.1.0-alpha.3 (2026-10-30)

The Workspace's components, on design-tokens 0.6.0.

- Added: `AppShell` (the dark rail of sections with counts, the top bar with the server, search and account),
  `SearchField`, `Badge`, `FilterChips` (a radio group of pills), `SplitPanes` (two or three labelled panes),
  `MailRow`, `ChatBubble`, `Composer` (chat and quick reply), `IncomingCall`, `CallPanel`, `CallBar`, `SignInLayout`
  and `SignInForm`, and `Icon` with its set of 29 icons.
- Responsive by design, on the layout's tokens: desktop from 1200px (the full rail, three panes), tablet from 600px
  (an icons-only rail with each section's name as its tooltip, two panes), phone below 600px (a bottom tab bar, one
  pane at a time). `SplitPanes` takes `active`, the pane the person is in, and `back`, a link to the pane before
  it, shown where that pane is hidden; with the selection in the address, the browser's Back agrees. Sign-in fits
  every width, and every control is at least 44px at tablet and phone widths.
- A navy button keeps a visible 1px edge in dark (`button-chrome-border`).
- Changed: `Avatar` takes one of six tints from the name (`tintOf`), the same name always the same tint.
- Added: Inter (`./fonts.css`, SIL Open Font License 1.1) and the token file with the Workspace tokens, both from
  design-tokens 0.6.0, as the lock records.
- The demo gains a Workspace page per screen (Mail, Chat, Calls, Sign in), light and dark: `demo/workspace.html`.
  Mail shows the mailbox's folders as a tree, never labels. Each screen's place is in its address (`#mail/2` is
  Mail with its third message open).
- Checks: `check-breakpoints` (every media query width is a breakpoint token) and `check-layout` (every demo screen
  at 1440, 1024, 768 and 390px, light and dark, in headless Chrome: nothing passes the edge or scrolls sideways,
  and no control at touch widths is under 44px).

## 0.1.0-alpha.2 (2026-10-28)

The token file is CSS a browser keeps whole.

- Fixed: `tokens.css` was a copy of `coolms/design-tokens`' SCSS file. Its first line, a `//` comment, is a comment in
  SCSS but not in CSS, so a browser dropped the whole light `:root` block behind it: in the light theme every
  `--cms-*` token was undefined and the components lost their colours, spacing and radii. It is now a copy of
  `dist/coolms-tokens.css`, the same blocks with a CSS comment header, from `coolms/design-tokens` v0.5.0, pinned in
  `design-tokens.lock.json` with the tag's commit.
- Added: `tools/check-css.mjs`, copied from v0.5.0 and pinned the same way, runs on the token file in
  `tokens:check`; `tools/check-css-teeth.mjs` makes sure it still fails a `//` header and a missing file.
- Changed: the README's install line names no version, and says to use 0.1.0-alpha.2 or later.

## 0.1.0-alpha.1 (2026-10-23)

The first pre-release. The package carries `design-tokens.lock.json` (#1).

- The 15 components of the CoolMS UI contract, each in every state the contract names. `elevation-required` is not
  offered.
- Server helpers for the contract's reactions R1 to R6: `offerFor`, `readRefusal`, `useReread`, `readConflict` and
  `needsClientUpdate`.
- `kit.css`, styled only with `--cms-*` tokens.
- The token file, the UI contract and its checker, all copied from `coolms/design-tokens` v0.4.0 and pinned in
  `design-tokens.lock.json`.
- A published build: one ES module plus type declarations. React is left to the application.
- A demo page with every state, in light and dark.
