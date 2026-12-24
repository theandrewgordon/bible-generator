# Interaction feedback for families

Start with one question a child or parent might ask. “Did my vote count?”
“Which controller is mine?” “Can I print this yet?” The screen should still
answer that question when sound is off and the animation has finished.

## Seven patterns to reuse

| Pattern | When to use it | What stays visible |
| --- | --- | --- |
| Change a label in place | A request takes time | Saving, Saved or Retry in the same control |
| Change an icon and its verb | The next tap does something different | Cancel during preparation, Stop during speech, Replay afterward |
| Confirm with a check | The server or device accepts an action | A controller number beside its player or a confirmed answer |
| Open a menu beside its button | A secondary choice needs context | The trigger, with focus restored on Escape |
| Show a short notice | A completed action removes the item from view | A route to the result or Undo. Keep failures visible until addressed |
| Move a link arrow slightly | A link receives keyboard focus or pointer hover | A clear destination and a steady tap target |
| Mark a checklist item | A step becomes complete | The check, the next step and a way back |

## Seven patterns to use selectively

| Pattern | Worth using when | Avoid |
| --- | --- | --- |
| Count pulse | The earned total actually increased | Counting through invented intermediate scores |
| Confetti | A family achieves a shared goal | Individual misses, Scripture, solemn scenes and repeated polling |
| Player emphasis | Someone joins or reconnects | Moving other players or changing their numbers |
| Layered preview | A parent asks to look inside a pack | Hiding information behind hover |
| Placeholder | A preview loads slowly | Flashing a placeholder for a fast result |
| Title reveal | A chapter opens for the first time | Delaying the passage or blocking input |
| Filled favorite | A save was acknowledged | Showing a stored bookmark while the request is pending |

## Six effects to skip by default

Skip pointer tilt and glare, expanding plus menus, shaking wrong answers,
dissolving input text, shimmering words and looping edge glows. A stable
label, a highlighted control or a specific next step usually helps more.

## Eight checks before release

Use the checks that fit the change. Capture the same view before and after,
record a measurement and name one behavior that still works. Distinguish
simulated inputs from a real device or a family playtest.

1. **Find the first action.** Align the invitation, a short explanation and
   the action. Try the smallest phone. Keep the free limit, host sign-in
   requirement and one-time price near the choices.
2. **Open the shared link as a guest.** Check the title, description, icon,
   image, crop and alternative text. Fetch the declared image and verify
   its dimensions and media type. Use public examples. Keep room codes,
   account details and children's answers out of previews. Take changing
   chapter counts from the verified release manifest.
3. **Select without shifting the target.** Compare default, focus, selected,
   pending and disabled states. Put the emphasis around the label. Check
   neighboring actions when a preview expands or a status changes.
4. **Keep visual meanings consistent.** Reuse the product's controls and
   colors. Make choosing, submitting and earning points distinct in both
   themes and over the brightest and darkest scenes.
5. **Follow the focus.** Tab forward and back, open a dialog and close it.
   Repeat with a controller where supported. Check whose turn it is,
   which control has focus and whether Back remains reachable.
6. **Check the whole choice.** Try 320 CSS pixels wide, short landscape,
   larger text and a TV. Check inside dialogs and the hosted game frame
   with its toolbar. Include four players and the unlocked Apostle. Allow
   scrolling if enlarged text needs it. Keep the focused item in view.
7. **Read at the distance of use.** Check controller labels from a sofa,
   answers at arm's length and verse references on paper. Adjust spacing
   before shrinking text. Stack actions or wrap a long label when needed.
8. **Say what changed.** Add a number, word or symbol to a color change.
   Identify the player who owns a controller and explain how to recover
   after an error. Show remaining time only for a real deadline.

### Five questions for a family walkthrough

Use the questions that fit the change. Ask a family to try the task without
coaching. A browser check can verify a button or a destination. Only the
players can tell us what they understood and what they want to replay.

1. **Where do I start?** Try reaching a subject and a family game separately.
   Show the next move at the first safe place to try it. Keep the active
   player's name and the control they actually have together.
2. **What goes together?** Put an offer beside the product it unlocks.
   Check the free, purchased and membership views. Compare destinations
   when two buttons look like different choices.
3. **What do I have to remember?** Leave the needed controls visible while
   children recall a verse or solve a puzzle. Offer a small hint first,
   with a way to ask for more. Keep optional discoveries secret.
4. **What can we handle for the family?** Suggest a returning player's
   traveler and confirm today's party. Back should retrace the screens
   actually visited. Try a sibling's Choose and Back on another player's
   turn. Replace a disconnected controller without moving other players.
5. **What will we remember tomorrow?** Show real progress, such as a rider
   leaving with a letter. Give the group a clear place to stop and resume.
   Match the ending to the passage. Ask what happened, why it mattered
   and which part they would play again. Check for repetitive work in the
   middle, too. Avoid timers or unfinished-task reminders just to keep a
   child playing.

### When the design calls for it

Use related neutrals within a page, tint shadows to the surface, and keep
the edges of a printed sheet clear. For a featured quotation, try moving
the opening mark into the margin while preserving the exact passage and
punctuation. Try a gradual fade behind captions and fade layered portraits
together. Check input response and dropped frames on the target device.
Test a phone's toolbar open and closed before choosing a fixed or dynamic
viewport height. Keep generated join codes free of easily confused letters
and numbers. Reserve a slashed zero for codes that can actually contain one.

For the public preview cards, run `node scripts/render_share_cards.cjs` with
the frontend Playwright dependency and Chromium installed. Review the four
JPEGs under `static/share` at thumbnail size. Inspect the social preview in
the intended client when practical. Seeing the correct metadata on the
page alone cannot establish what a sharing service has cached.

## Product checks

- **Printables.** Double-tap Save, delay the reply, then try a failed request.
  A retry should request the same value. An HTML sign-in response cannot
  enable a PDF download. A partial pack should name the missing pieces.
- **Learning.** Stop a voice while it is preparing. Change questions and
  replay. Try a miss and a correct answer with two learners. Only the
  learner who earned points should see a score change.
- **Family Game Night.** Lock an answer, reconnect and refresh the display.
  Keep answers private until reveal. Celebrate a shared result once.
- **Scroll Quest.** Pair controller two first. Try a second claim, disconnect
  and return. Check that the caption clears the controls on a small phone
  and every player can identify their action on a shared screen.
- **Worship and WeekFlow.** Edit during a save and reopen an earlier step.
  Confirm the latest saved version on the operator's device. Keep
  projected lyrics and Scripture steady.

Repeat the relevant checks with reduced motion and sound off. Respect both
system and in-product preferences. Never wait for an animation to finish
before accepting input. Compare the same scene, players and hardware when
reporting performance.
