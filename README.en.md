# Coaching practice tracker (Carnet de coach)

**Version 3.2.0 (November 2026)** · Tool © 2026 Allan Oudomphong · PolyForm Shield 1.0.0 licence · *Version française : [README.md](README.md)*

## What your notebook is for

**Fewer distractions, more practice.** Your notebook helps you do the three things that make you a coach, and turns doing them into a game.

1. **Coach a lot.** Marketing, courses, keeping up with the field: all interesting, but none of it replaces the heart of the job: meeting people, coaching, making offers. Your notebook counts those hours, turns them into charts and levels up your coach profile, one level at a time, just like in a game.
2. **Sharpen a few skills.** You leave coaching school knowing a lot and mastering little. Pick one or two skills, pour every session and your supervision into them until they become second nature, then move on to the next ones. That is what gives weight to everything you have learned.
3. **Build your practice through relationships.** Coaching sells through coaching. Your notebook nudges you towards the moves that lead to real conversations: keeping your network alive, inviting, making offers, surrounding yourself with peers who face the same challenges. What many coaches dread becomes a game.

*Thirty seconds after each session is all it takes.*

---

A logbook to run your coaching practice. You log your meetings, your proposals and the people you work with, and you track your indicators, your practice XP, your deliberate practice, your goals and your follow-ups.

The app opens from its web address and installs on your computer like an app. There is no account to create and no subscription. **Your data is never online**: it stays on your computer, in **a single file** `coaching-data.json`, kept in the folder of your choice (session summaries and transcripts, if you keep any, sit next to it in `seances/`).

- This file holds your entries, your settings, your logo and your banner.
- It can be encrypted with a password.
- A backup copy is made automatically in the `sauvegardes/` (backups) subfolder.

**Browser required:** Chrome or Edge on a computer. Firefox, Safari and mobile devices cannot write to a folder.

**Language:** English or French. The **FR / EN** button, top right, switches the whole app's language at any time; your data does not change.

## Contents

1. [Getting started](#1-getting-started)
2. [First launch: the welcome and the roadmap](#2-first-launch-the-welcome-and-the-roadmap)
3. [Today and the three spaces](#3-today-and-the-three-spaces)
4. [Logging time](#4-logging-time)
5. [Manage: dashboard](#5-manage-dashboard)
6. [Manage: activity](#6-manage-activity)
7. [Manage: my entries](#7-manage-my-entries)
8. [Relationships: people, follow-ups, network](#8-relationships-people-follow-ups-network)
9. [Proposals and contracts](#9-proposals-and-contracts)
10. [Grow: deliberate practice](#10-grow-deliberate-practice)
11. [My profile: your coach profile](#11-my-profile-your-coach-profile)
12. [Costs and real hourly rate](#12-costs-and-real-hourly-rate)
13. [Settings (⚙ menu)](#13-settings--menu)
14. [Security and encryption](#14-security-and-encryption)
15. [Your data: saving, backups, recovery](#15-your-data-saving-backups-recovery)
16. [What's new and versions](#16-whats-new-and-versions)
17. [Sharing with a peer](#17-sharing-with-a-peer)
18. [Troubleshooting](#18-troubleshooting)
19. [Licence and use](#19-licence-and-use)
20. [Version history](#20-version-history)
21. [About](#21-about)
22. [How the tool is built](#22-how-the-tool-is-built)

---

## 1. Getting started

### Install the app (2 minutes, once)

1. Open **[carnet-de-coach.fr](https://carnet-de-coach.fr)** in Chrome or Edge, then “Open the notebook”. The app itself lives at **carnet-de-coach.fr/app/**.
2. Click the **Install** icon, to the right of the address bar: a screen with a downward arrow. In Edge, the option is also in the menu **⋯ > Apps > Install this site as an app**.
3. The app appears in your Start menu, or in the Dock and Launchpad on a Mac. It opens in its own window and **works even offline**.

**Icons.** The installed app's icon (Start menu, taskbar, Dock) is the same for everyone. The tab and title-bar icon uses your notebook's logo, if you added one (Settings > Appearance).

**Updates are automatic.** On the next launch, a “New version available” banner offers to reload, then a screen presents what's new (see [part 16](#16-whats-new-and-versions)).

### Choose where to keep your notebook

Choose a folder on your computer, preferably a synced one (OneDrive, Google Drive…): your notebook then follows you from one computer to another, and it is backed up.

- **You are starting out:** click “Start”. The roadmap will suggest choosing the folder among your first missions.
- **You already have a `coaching-data.json`:** on the welcome screen, click “I already have a notebook: open its folder”.

When the browser asks for access to the folder, choose **“Allow on every visit”** if the option is offered. You will have nothing more to do on later launches.

### Change language

The **FR / EN** choice in the **My notebook** menu, top right (and the “Français / English” link on the welcome screen), switches the whole app to English or French, instantly: nothing reloads, and an encrypted notebook stays unlocked. The choice is specific to each computer and browser. By default, the app follows the browser's language.

- Only the tool's own texts are translated: your entries, your type names and your skills stay as you wrote them.
- A notebook created in English starts with English labels (types, suggested skills).
- The demo notebook exists in both languages.

> Keep your notebook in a folder of your own. Never put it in a public space or one shared with other people.

---

## 2. First launch: the welcome and the roadmap

### The welcome (less than a minute)

A new notebook opens on five screens:

| Screen | What you do there |
|---|---|
| Welcome | A welcome letter. One link imports a backup or a template passed on by a peer, another lets you **explore a demo notebook**. |
| What your notebook is for | The notebook's three values on one page: coach a lot, sharpen a few skills, build your practice through relationships (the text [at the top of this manual](#what-your-notebook-is-for)). You can read it again at the top of the About tab. |
| Your modules | “What do you want to work on?”: tick ① Coach a lot, ② Sharpen my skills, ③ Build my practice and, optionally, ④ The game; or a shortcut, **Essentials** (offered by default) or **All** (see [My notebook: the modules](#my-notebook-the-modules)). |
| Your experience | “How long have you been coaching?”: “I'm just starting”, or “Since” a year, then your coaching, deliberate practice and supervision hours year by year (a rough figure is enough; the other volumes unfold with one click). See [Your experience before the tool](#your-experience-before-the-tool). |
| Your identity | Your name or your practice's name, your logo, a colour palette. |

“Enter my notebook” takes you straight to the tool, and the first mission is shown to you.

The **small house**, left of the tabs, opens the [carnet-de-coach.fr](https://carnet-de-coach.fr) website in a new tab. The welcome screen and the full tour (name, logo, colours) can be replayed from **Settings > Getting started > Replay the welcome**; “Back to my notebook” returns you where you were, without locking the notebook again.

### The demo notebook

“Explore a demo notebook”, on the welcome screen, opens the notebook of Camille Martin, a **fictional** coach of managers: fourteen months of practice, people at every stage, a filled-in coach profile. All its modules are switched on. It opens with a short presentation of the approach followed by a thirteen-step tour of the pages (to follow or skip), including one on the “My notebook” menu; if you hide modules, the tour skips the steps about them. Everything can be explored freely. A banner reminds you it is a demo; “Replay the tour” restarts the presentation; “Create my own notebook” closes it and starts the welcome of a new notebook. The demo notebook is never written to a folder. It exists in English and in French, depending on the language chosen.

### The roadmap

The rest is discovered by using it. The **roadmap**, at the bottom right, suggests **one mission at a time**, in four chapters, plus a last one while a module is hidden:

| Chapter | Missions |
|---|---|
| 1. First steps | Log your first meeting, link it to a person, write a note, prepare a session (module ①), look at your activity, open a person's profile, bring in your experience from before the tool (or say you are just starting), choose where to keep your notebook, protect it with a password. |
| 2. Grow your practice | Understand your pipeline (see below), log a network contact, give a person a contact frequency, log an invitation, send a proposal, follow it through to the answer; look at your network (module ③). |
| 3. Practise deliberately (module ②) | Complete your coach profile (with ④), name at least 3 skills, assign your first XP, choose a focus, create an action, write a note and keep it for supervision, log a prepared supervision. |
| 4. Manage (module ①) | Choose your indicators, set your priority goal, enter your costs (with ③). |
| Going further | Switch on a module, with the “My notebook” menu. |

- **“Show me”** highlights where to act, on the right tab.
- A mission checks itself off **on its own** when you do the action, wherever you do it.
- Each completed chapter unlocks a **“Roadmap: …”** achievement.
- Missions of a hidden module do not appear.
- **Existing notebook**: when updating, missions already done are ticked silently and the roadmap stays collapsed.
- To hide or show it again: **Settings > Getting started > Show the roadmap**.

### Create your clients through relationships

The “Understand your pipeline” mission opens two pages, available at any time with the **“? The stages”** button in the People tab.

1. **The approach.** Coaches are often advised to use social media, content and marketing: a legitimate path, with its price. This notebook follows that of coaches who have been making a living from it for years: coaching sells through coaching, and you create your clients one conversation at a time. Six principles, each with the entry type that goes with it: meet people every day, help with no strings attached, let people experience coaching, choose your clients, make the offer and ask for referrals, work in a cycle of set length at a fair price. With the notebook's benchmarks for one signed contract: about 13 invitations, 4 people in conversation, 10 conversations, 2 proposals.
2. **The stages.** A person's path, from first meeting to contract, and for each stage **the entry that moves it forward** (see [part 8](#8-relationships-people-follow-ups-network)).

In between, **the foundation: keeping your network alive.** Meeting people does not stop at the first coffee: the people you already know are your most fertile ground. Give each of them a contact frequency, and the notebook brings them back in “To follow up” when the time comes; with module ③, the Network page (Relationships) shows your circles, the bridges between them and the groups to warm up.

### Celebrations

When you pass a milestone, the tool celebrates it, at three levels of intensity:

- a discreet **banner** when a statistic goes up a level;
- a **card** for a new overall level;
- a full-screen **celebration** for an achievement, with its tier (Bronze, Silver, Gold, Legendary).

Several milestones passed at once follow one another, from the biggest to the smallest. A completed mission is signalled by a small roadmap notification. To turn celebrations off: **Settings > Getting started > Animated celebrations**.

### My notebook: the modules

The **core** is always there: logging time, Activity, My entries, People (pipeline, profile, circles, “To follow up” and “Handle”, contact frequency and follow-ups at your pace), the levels and totals at the top of the banners, Settings and About. On top, you add the **modules** you want to work on, modelled on [the notebook's three values](#what-your-notebook-is-for), plus the game:

| Module | What it adds |
|---|---|
| ① **Coach a lot** | The **dashboard** (indicators, priority goal, action plan, indicator tracking), indicators 4 to 6 below the banners, choosing and dragging indicators, Settings > Banner indicators. |
| ② **Sharpen my skills** | The **Deliberate practice** tab (compass, practice XP, transfers, supervision prep), the XP, focus and remarks block of the entry form and of the entry card, the “XP to assign” box and its list, the XP button in My entries, the XP invested with a person, Settings > Skills. |
| ③ **Build my practice** | The **Network** tab, closeness, audience and topic in the profile, **Sales skills** (0 to 5 XP and a comment), the “Grow your practice” card (funnel), the **List** view of people, the **directory of professionals** and referrals, supervision costs, Settings > People tracking and Activity costs (real hourly rate). |
| ④ **The game** (optional) | The **Coach profile** (rank, level, achievements, wins), your **level and rank top right**, next to your avatar, and the **celebrations**. |
| ⑤ **Language of influence** (optional) | The **Grow › Influence** page (quotes, metaphors, stories), the **quote when the notebook opens** and the “Draw a story” practice. Off at first, even for a notebook already on “All”. |

Two shortcuts: **Essentials** (no module) and **All** (all five). As soon as one module is on, Settings also shows activity types and customisation (tool name, motto, banner image, colours).

You choose when you start (“What do you want to work on?”), then at any time with the **My notebook ▾** menu, top right, or in **Settings > My notebook**. The choice is saved in your notebook. **Nothing is lost**: a hidden module deletes nothing, and **what it hides stops flagging anything** (no XP “to assign”, no Sales skills comment required). If the open tab disappears, the notebook goes back to Activity.

In **Essentials** (the former simple mode):

- **Tabs**: Activity (the main screen), My entries, People, Settings, About.
- **Entry form**: types are shown one below the other, with their meaning (“I invited someone to experience coaching”…), then your other types. What remains: length, person, “What came up”, meeting notes and follow-up (notes sent, summary). A proposal keeps its amount and commitment length.
- **Activity**: the time-spent-per-month chart and your 3 main indicators (excluding practice XP, goals and costs).
- **Notes**: a single area. Editing an entry: without XP or supervision costs.
- **People**: Pipeline view only, with “To follow up” above. The profile has no closeness, invested XP, audience or topic.
- **Settings**: My notebook, your name, your logo and a suggested palette; security, storage, sharing and getting started.

**Updating from 3.1**: a notebook in simple mode moves to Essentials, a notebook in full mode moves to All. Nothing else changes.

---


## 3. Today and the three spaces

The notebook opens on **Today**. At the top, a dark bar gathers your notebook's name, the **three spaces** and “+ Log time”; right below, the tabs of the open space (for example Dashboard, Activity, My entries for Manage).

| Where | What you find there |
|---|---|
| **Today** | Your three markers (coaching hours, deliberate practice, conversations), the “Prepare a session” card (module ①), the first people to follow up with “Handle”, your priority goal, your next action, your latest entry, and three doors to the spaces. |
| **Manage** | [Dashboard](#5-manage-dashboard) (module ①), [Activity](#6-manage-activity) with the funnel (module ③) and your detailed statistics (module ④), [My entries](#7-manage-my-entries). |
| **Relationships** | [People](#8-relationships-people-follow-ups-network) and their pipeline, To follow up (the full list), Network (module ③). |
| **Grow** | [Skills](#10-grow-deliberate-practice) (compass, focus, actions), Practice XP, Supervision (module ②). |
| **My profile** | Your avatar top right, or your logo: [your coach profile](#11-my-profile-your-coach-profile). |
| **⚙** | [Settings](#13-settings--menu), About and help, What's new, website, folder, exports. |
| **My notebook** | The modules on display, the profile theme (Professional or Video game) and the language. |

Hiding a module hides its pages: in **Essentials**, the bar keeps Today, Manage (Activity, My entries) and Relationships (People, To follow up).

## 4. Logging time

This is the everyday gesture: after each meeting, click **“+ Log time”**, top right. It takes less than 30 seconds.

- **Date.** Today by default.
- **Type.** One button per activity type, in its colour, in the order of a client's journey: **Networking › Invitation › Conversation › Proposal › Session › Debrief › Supervision**, then your other types (Other…) on the next line. **Networking** logs a contact from your network (coffee, event, call), the starting point of the journey. The **Invitation** type is used to log each time you offer someone a coaching conversation (no default length).
- **Length.**
  - Buttons offer the usual lengths.
  - The “Other length” field accepts `2,5`, `2.5`, `2h30`, `2h`, `150min` or `1:30`.
  - A number on its own counts as hours up to 10, minutes beyond. There is no cap.
- **Person.**
  - Your recent people appear as buttons.
  - For anyone else, type a few letters in the “Search or create a person…” field: names show up as you type, ignoring accents and capitals. Matches at the start of a first or last name come first, then the people you have seen recently. Archived people are included too, marked “archived”.
  - Pick with the mouse, or with the arrow keys then Enter. Escape closes the list.
  - “+ Create”, at the bottom of the list, followed by the name you typed, creates a new person.
  - It is **required** for a meeting, an invitation, a conversation, a proposal, a session or a debrief; optional for a supervision and for the types you add. The setting can be changed type by type (see [Settings](#13-settings--menu), “Person” column).
- **What came up.** One line: theme, insight, pattern spotted. For a networking entry, the area takes several lines (who, in what context, what was said, what's next) and grows with your text.
- **The tabs.** **Entry** (type, date, length, person, a one-line summary), **Notes**, **Debrief** and, for sessions and conversations (module ①), **Summary** and **Transcript**. You can save from any of them. An annex fits on a single page; a proposal has no Debrief. Parts that depend on a hidden module do not appear.
- **Draft.** What you write is saved automatically, in your notebook (encrypted with it). Closing the window, locking or reloading the page loses nothing: open the entry again to carry on, or choose “Clear the draft”. A draft counts neither in your hours nor in your XP.
- **Notes.** A large optional area. It shows up in My entries (“Notes” button), in the person's profile, in the CSV export and in the CSV import (“Notes” column).
  - Formatting shows as you write: `#`, `##`, `###` then space make a heading; `>` then space, a toggle, whose content you indent with Tab (Shift+Tab moves it back out) and which Ctrl+Enter opens or closes; `-` then space, a list; `---`, a separator; Ctrl+B, bold. A heading can also be a toggle. The buttons above the area do the same; ⇅ collapses or expands everything, ⤢ enlarges the block.
  - Ctrl+Z and Ctrl+Y undo and redo. Escape leaves the area; a second Escape closes the window.
  - The notebook keeps plain text, with the same conventions as before (`▸ Title` for a toggle): your older notes are not converted.
- **Session follow-up** (module ①, sessions and conversations by default, adjustable in Settings › Session follow-up), once the person is chosen. The Notes tab has three stages; a click on their title collapses them:
  - **Before.** **Agreements** (the previous session's; “Default agreements” offers the template from Settings), **Planned focus** (for you; “To improve” from the last session arrives there by itself), **Session plan** (with the leads from recent sessions), **Open commitments**, **What has changed**. The collapsed lines at the top of the blocks recall what comes from earlier sessions; one click reuses it.
  - **Open commitments**: **Not started**, **In progress**, **Done** or **Dropped**, with a line on what happened. Each session keeps its line (“Session by session”). An open commitment comes back at the next session (“carried over ×2”).
  - **During.** **Session model** (the notes) and **Overall model**, a text that follows the person from session to session. Each session keeps its version; **Versions** reads them again or restores them. Reopening an old entry shows the version from that time, read-only: the current version never changes without you seeing it. “Latest notes” opens those of the last session.
  - **After.** **Commitments made** (by the person or by you: “Me”) and **Leads to explore**; Enter adds another one.
- **Debrief.** The look back at your **focus** (Not kept, Partly, Kept, a remark, “Keep it for the next session”), the deliberate practice described below, and your **self-modelling**: **Success, experiment, learning**, **What was difficult** (“Keep for the next supervision” box, ticked by default) and **To improve next time**, which comes back in “Planned focus” at the next session.
- **Summary** and **Transcript.** To keep a session's summary and transcript next to its entry, for example those from Transcrire. Paste the text, then **Save summary** or **Save transcript**: it is written straight away and becomes read-only. **Edit** reopens it, **Cancel** goes back to the saved version.
  - **Search**, ignoring accents and capitals: Enter or ↓ goes to the next match, ↑ to the previous one; a toggle opens if the word is inside.
  - In the transcript, the **slider** follows the times in the text: drag it to go to a moment of the session.
  - **Markers** name the main parts of the session. Move over a line and click **+**, or open **Markers** then **Paste a list**: one line per marker, `00:12:34 Title`. “Copy the prompt for the LLM” gives you the text to send it with the transcript. They form a band above the slider, where a click takes you to the passage, and headings in the text, where a click lets you rename or remove. The transcript itself is not changed.
  - **Anonymise** shows a masked version without touching the original: their name and the terms in their record, plus emails, phone numbers and links. The panel shows and edits the same terms as the **Terms** tab of the record (see below), and “To check” lists names possibly missed in this text. Read it through before sharing. **Copy** or **Save as…** gives the anonymised version.
  - These texts are neither in the notebook nor in the browser, but in one file per session (see [part 15](#15-your-data-saving-backups-recovery)). So you need Chrome or Edge on a computer, and a linked folder; otherwise the tab says so and does not offer to paste.
- **Follow-up.** “Recap email sent” and “Summary” boxes, at the top of the Notes tab, for face-to-face meetings.
- **Answer** (Invitation). “They said no” box if the person declines. You can tick it later, in the entry card (My entries). Your noes are counted in Activity.
- **Deliberate practice actions.** For each of your actions in progress that concerns this meeting type: **Yes**, **Partly** or **No**. Clicking the answer again clears it. It is the quickest part: start there.
- **Practice XP** (module ②). Every meeting earns XP based on its length and type: **10 minutes = 1 XP**, rounded to the nearest, multiplied by **2** for a session or a conversation, **3** for a supervision, **1** for a debrief or a training type you added (role “Deliberate practice”; an added type with the role “Coaching hours” counts ×2). A 1h30 session earns 18 XP, a 1-hour conversation 12 XP, a 1h30 supervision 27 XP, a 1h30 debrief 9 XP. The multipliers are fixed.
  - The header shows “18 XP to assign” and how it is calculated; it follows the type and length live.
  - All your tracked skills are listed, **your focus first**, with **−** and **+**. The counter shows “6 left”, then “all assigned ✓”; you cannot go over the budget.
  - Shortcuts: **All on focus** and **Split evenly**.
  - You can save without assigning everything: the remaining XP wait for you in Deliberate practice, “XP to assign” box (see below). They count for no skill until they are assigned.
  - A networking meeting, an invitation, a proposal or an extra earns no practice XP.
- **Sales skills** (module ③). After a networking meeting, an invitation or a proposal: **0 to 5 XP** depending on how at ease you were, and **what was easy, what was hard**. This comment is required, even at 0 XP; without module ③ the block does not appear and nothing is required.
- **Remarks by skill.** Your skills appear as pills, your focus first: a click opens a “What I noticed” area and a **“Keep for the next supervision”** box. Everything is optional.
- **Proposal.** Amount, number of planned sessions, commitment length. A proposal is saved as “Pending” (see [part 9](#9-proposals-and-contracts)).
- **Supervision.** Cost of this session. Leave the field empty to count the average price set in Settings (shown greyed out), or enter the actual amount: it takes precedence over the average price. If you later change the average price, all sessions without a custom amount follow. Tick **“Unpaid supervision”** for a session offered or included elsewhere: it is then not counted in your costs.
  - If notes are kept for supervision, they show below with what you take from them (see [part 10](#10-grow-deliberate-practice)). Untick “Attach the notes…” for an unrelated supervision.

---

## 5. Manage: dashboard

This is your direction: look at it once a week.

### Main indicators

These are the first 3 indicators you chose (see [part 6](#6-manage-activity)). They show the value for the year, that of the last 31 days and a trend line. To change them, click “Change my indicators”.

### To follow up

Since 4.0.0, this block is no longer on the dashboard: the first four people are on **Today**, the full list in **Relationships › To follow up**. The list of what needs action, most urgent first.

| Alert | When it appears | Buttons |
|---|---|---|
| **Action linked to a person** | It is overdue or due within 7 days. | Handle |
| **Pending proposal** | A proposal is awaiting an answer and no action is planned for the person. The waiting time turns red from 14 days. | Accepted · Refused (can be undone) · Handle |
| **Engagement ending** | The contract ends within 21 days, ended less than 45 days ago, or the last planned session has been reached. Only once per contract: once the review is planned, it does not come back, even when the action is done; a new contract (renewal) brings it back. | Plan the review · Handle |
| **No contact** | The person is in conversation or awaiting an answer, with no action planned, and no contact for the chosen threshold (30 days by default, no alert beyond 365 days). | Handle |
| **Regular follow-up** | The last exchange with the person is older than their contact frequency (every 3 months by default), with no action planned and no other alert for them. Applies to everyone, network contacts included, except people marked “No follow-up”. The line shows their circles, their frequency and, if filled in, “To pick up:” followed by the next topic to raise. | Prepare · Handle |

A person appears only once in the list. Click a name to open the person's profile.

A **debrief** is not an exchange with the person: it counts neither as the last contact (regular follow-up, “No contact”, profile, people list, Network), nor as the first contact, nor in the size of Network dots.

**Prepare** opens the profile on the Notes tab, with the cursor in “Next topic to raise”: a way to reread what to keep in mind before getting back in touch.

**Handle** opens a small window:

- **Done?** For an action: “Done” or “Cancelled”. For a regular follow-up or a person with no contact: “Done: log the exchange…” opens “Log time” prefilled (Networking or Conversation, the person, today).
- **Reschedule**: +2 days, +1 week, +1 month or the date of your choice. For an action, it is its new date; for a regular follow-up or a person with no contact, a “Follow up with …” action is created on that date; for a proposal or an engagement ending, the reminder is postponed to that date.
- **Later**: postpones the reminder by the length set in Settings > People tracking (14 days by default), without changing the frequency.
- **Comment**: for an action, it is added, dated (“11/14: …”), to its “Result”; for a person, it replaces their “Next topic to raise”.
- At the bottom: “Delete the action” (can be undone), “Stop following up” (the frequency becomes “No follow-up”) or “Mark as no follow-up”.

Choose an outcome (or just write a comment), then “Save”.

### Priority goal

Your current priorities, each with its objective and what it means for you. You can reorder them with the arrows or by drag and drop.

### Action plan

This block is open by default. Click its title to collapse it: it then shows a summary, with the number of actions in progress and overdue.

Each action has a goal or a category, a description, a person (optional), a due date, a result and a status: In progress, Paused, Done or Cancelled. A click on the person opens the same search field as in the entry form; “— No person” removes it.

- An overdue action is shown in red.
- The “In progress”, “Paused”, “Done” and “Cancelled” pills filter the list.
- The first column offers your priority goals, then two **categories** that are always there: **Network** and **Deliberate practice** (with module ②). “Other…” opens a free field that **suggests** the values you have already typed, so you reuse the same words.
- **Deliberate practice**: an action in this category is the same as in the action library (“↔ library” and its skill, under the text). Text and status are shared: In progress ↔ in progress, Paused ↔ paused, Done ↔ acquired; Cancelled pauses it in the library. At most three actions can be in progress. Choosing this category for a plan action adds it to the library. Deleting the action on one side deletes it on the other, unless it has already been used in entries: it then stays in the library, paused. The category of a linked action cannot be changed.
- Actions created from a profile or a follow-up have “Follow-up” as their goal.
- The ✕ at the end of the row deletes the action, without confirmation: “Cancel”, in the message that appears, brings it back.
- On a screen narrower than 1200 px, each action takes two lines: the full action, then the goal, the person, the date, the result and the status.

### Indicator tracking

Your targets per quarter, half-year and year: coaching hours, conversations, people coached, deliberate practice, accepted revenue. Each period has an ambition sentence. A bar shows progress. The menu at the top right selects the period.

This block is collapsed by default. Click its title to open it: collapsed, it shows the period and the progress of the quarter's targets. Your open/closed choice is remembered on your computer.

> On a wide screen (1700 px and more), “To follow up” and “Priority goal” sit side by side.

---

## 6. Manage: activity

The tab was called “Metrics” until version 1.7.

### My indicators

You choose up to 6 indicators. The first 3 are **main** ones: they are shown large, also on the dashboard. The next ones are secondary.

In the top right corner of a main banner: the statistic's **level** (the same as in your coach profile: coaching hours, conversations, people coached, deliberate practice, invitations, revenue), and below it your **all-time total** (“412 h”). Indicators that add up without a level (new people, people seen, referrals) show only their total.

- To swap two indicators, drag one onto the other.
- To change them, open “Choose my indicators”. The catalogue shows your actual value to date for each one.

The catalogue has 23 indicators, in 4 pillars:

- **Coach a lot:**
  - coaching hours;
  - conversations;
  - people coached;
  - consistency (active weeks out of the last 12);
  - new people;
  - active clients (31 days).
- **Practise deliberately:**
  - deliberate practice;
  - post-session discipline (notes, summary and XP assigned, over 90 rolling days);
  - practice XP (XP earned over 90 days, compared with the previous 90 days; level and total at the top right of the banner).
- **Grow the practice:**
  - revenue accepted / proposed;
  - conversion rate;
  - pending proposals;
  - acceptance rate;
  - average deal;
  - real hourly rate;
  - invitations;
  - network kept alive: people with a contact frequency, contacted on time (“16 / 20”);
  - people seen: different people over 90 days, compared with the previous 90 days;
  - referrals: people “referred or introduced by” during the year, and how many became clients.
- **Manage:**
  - overdue actions;
  - progress on the quarter's targets;
  - share of coaching in your total time.

### Charts

- **Year.** The 2024, 2025, 2026… buttons select the year shown.
- **Time spent per month.** One stacked bar per month, with your number 1 type at the base. Hover a bar to see the detail. A year that is only declared (dotted chip) shows a hatched block with its volumes, with no monthly detail; the year you started the tool has, before January, a hatched “Before” column for the declared hours. The year's indicators only count your entries. Under “Grow your practice”, a line recalls the invitations, proposals, contracts and revenue declared for the year.
- **Grow your practice.** Two views, for the selected year:
  - **Funnel**: invitations, people in conversation, people with a proposal, clients signed. Between each stage, the **conversion rate** (and that of the previous year). The stages read from left to right, in columns of proportional height. Below, on one row: the overall conversion rate, revenue signed (compared with the previous year), the average deal, your **Sales skills** (the year's XP on your networking meetings, invitations and proposals, with the number of rated entries and the average per rating) and your **noes received** (declined invitations and refused proposals): those who get the most noes often get the most yeses. Rates compare distinct people; “—” when the previous stage is not filled in (for example as long as you do not log your invitations).
  - **By month**: invitations, conversations, proposals and signatures, month by month, to see your pace.
- Practice XP are read on the practice compass and in the XP panel of the Deliberate practice tab.

---

## 7. Manage: my entries

The detail of all your meetings, filterable and editable directly in the table.

- **Filters.**
  - Click a year, a type or one or more people. Click again to remove the filter.
  - Archived people are in a drop-down list, “Archived people”.
- **Summary.** Number of entries, total time, of which coaching, deliberate practice, and percentages of notes and summaries done.
- **Person tile.** When you select a person, their tile shows to the right of the filters. If you select several, one tab per person lets you switch between them.
  - **Left:** their pipeline stage (Met, In conversation, Client…), role and website, dates, figures, and the Profile and Archive buttons.
  - **Right:** the XP invested with this person, skill by skill.
  - **Below:** the timeline of their interactions, with the date (dd/mm) above each one and the year in the middle of its period.
- **Years.** Sorted from most recent to oldest.
- **Table.** The columns are, in order: Person, Date, Type, Length, Notes, Summ., the Info / Notes / XP buttons, What came up.
  - **Sorting.** By default, from the most recent to the oldest. A click on a column heading sorts by it (alphabetical or ascending order), a second click reverses the order; a ▲ or ▼ arrow shows the sorted column and the direction. Empty cells always go last.
  - **Person**: a click on the name opens a search field (recent people first) to change an entry's person, create one, or remove it (“— No person”) on a type where it is optional. An entry missing a required person is outlined in red; “Deleted person” marks an entry whose person was deleted. The small magnifier next to it filters the table on that person.
  - **Length**: “Other…”, at the bottom of the list, lets you type any length (`2,5`, `2h30`, `150min`), then Enter.
  - Every change is saved immediately.
  - **Info**, **Notes** and **XP** open the entry in the same tabbed window as when creating it, on the tab you want: **Entry** (date, type, length, person, contract and cost, “They said no”), **Notes** or **Debrief** (XP, action answers, remarks, supervision feedback). Everything can be edited there, then **Save**. If you close without saving, your changes stay as a draft and the entry does not change; open it again to save or discard them.
  - **Notes** turns green with ✓ when the Notes field is filled in. **XP** (module ②, absent for an entry that earns no XP) turns green with ✓ when all its XP are assigned; otherwise it stays neutral. In the card, if you shorten the length or change the type of an entry already assigned, the budget is recalculated: there may be more XP assigned than the entry earns: the notebook immediately asks you to **correct the assignment** (in the table as in the card), and the card cannot be saved until you do. If you answer “Later”, a **red dot** on “XP” reminds you, and the entry waits in “Assign pending XP” (see Deliberate practice). Sales skills go from 0 to 5.
  - ✕ deletes an entry, after confirmation (the window shows its type and date). You can still undo for a few seconds.
- **Export CSV** (bottom of the page). A spreadsheet of all your entries.

---

## 8. Relationships: people, follow-ups, network

### To follow up

**Relationships › To follow up** gives the full list, with the same buttons as on Today (see [part 5](#5-manage-dashboard)).

### Views

- **Pipeline** (default): one column per stage, with its number of people and totals (pending proposals, contracts in progress).
  - **Network contacts** (networking only) and people **with no entry at all** are not in the pipeline. A line below the pipeline counts them; “Show them as a list” opens the List view filtered on them. A search that finds them shows them below that line.
  - Each card shows the photo and name, then, across the full width: role, pending amount or contract progress, next action or last contact. An icon opens the person's website.
  - Drag a card into another column to change its stage by hand.
  - Setting “Automatic” again on the profile clears that manual choice.
- **List**: compact tiles, with photo, name, stage, source, role, website, last contact, contract and next action.
  - Stage filters show the number of people in each.
  - Tiles are sorted by next action, then by last contact.
- **Search**: on name, role, circles, source, notes and website.
- **Archived people**: a checkbox to show them.

### The stages

The stage is calculated on its own from your entries. The **“? The stages”** button recalls the approach and what to log at each stage (see [part 2](#create-your-clients-through-relationships)).

The pipeline starts with the **invitation**. Before that, someone you have met (Networking) is a **network contact**: outside the pipeline, they have their profile, circles and contact frequency, and come back in “To follow up” when that frequency is overdue.

| Stage | Automatic rule |
|---|---|
| Network contact (outside the pipeline) | No invitation, conversation, session, proposal or supervision: networking only, or no entry. |
| Invited | At least one invitation, with no conversation or session. |
| In conversation | At least one conversation or session, with no pending proposal. |
| Proposal sent | At least one “Pending” proposal. |
| Client | A contract in progress, or a session after the end of the contract. |
| Engagement ended | The contract has expired. With no commitment length, the person moves to this stage after 120 days without contact. |
| No follow-up | All proposals were refused and there has been no contact since, or it is a manual choice. |
| Supervisor | At least one supervision with this person, and no accepted proposal. |

A stage chosen by hand, on the profile or by drag and drop, holds until the next entry concerning the person.

### The person profile

To open a profile, click a card, a name in “To follow up”, a dot on the Network page, or “Profile” in a person's tile in My entries. You can also create a person with “+ New person”.

**At the top, always visible:**

- **Photo.**
  - Click the circle: without a photo, you choose an image; with a photo, a small menu offers “Change photo…” or “Remove photo”. Frame the image in the disc: drag to centre, then zoom with the slider or the mouse wheel.
  - The photo is compressed (about 5 KB) and stored in your notebook, so it is encrypted with it.
- **Name** and **role**, in one line: role and organisation.
- **Phone, email, website**, to the right of the name, in wide fields. The icon in front of each field becomes active once it is filled in: the envelope opens your email app, the globe opens the website, the handset starts the call (only on a phone or tablet). Phone numbers are spaced automatically (French format): `0123456789` becomes `01 23 45 67 89`, and `+33123456789` becomes `+33 1 23 45 67 89`.
- **Exchanges.** A timeline with one dot per exchange, in its type's colour, **without debriefs** (they are not exchanges with the person). Above, the number of exchanges; below, the legend of the types present with their count. When dots overlap, those of the types ranked highest in Settings > Activity types come on top. The date (dd/mm) is above each dot and the year in the middle of its period. Hover a dot to see the detail.

Then four tabs, plus **Texts**, **Terms** and **Pro** depending on the person. The profile opens on **Overview**; “Prepare”, in “To follow up”, opens it on **Notes**.

**Overview**

- **Indicators**, on the left: last contact, coaching hours, conversations, sessions, contract, first contact.
- **XP invested with this person**, on the right, skill by skill (module ②).
- **Action plan**, below: the actions linked to the person. You can add some with a date and tick them once done. They also appear in the dashboard's action plan.

**Contact**

- At the top, on two rows of aligned boxes:
  - **Stage**: automatic or chosen by hand.
  - **Closeness** (module ③): Close, Regular (default) or Occasional. Independent of circles.
  - **Contact frequency**: every month, every 3 months (default), every 6 months, once a year or no follow-up.
  - **Circles**: the groups the person belongs to (entrepreneurs club, former colleagues, coaching school…), as many as you like. “+ circle” suggests the circles already used, the largest first; type a new name to create one. The ✕ on a pill removes it.
  - **Audience** (module ③): which audience the person belongs to. The small ▾ lists the values already used; a new value is added to the list.
  - **Topic** (module ③): what the person comes to work on, **one or several**. “+ topic” suggests the ones already used, most frequent first, or creates one; “Legitimacy; Leadership” adds two at once. The ✕ on a pill removes it. Audience and topics feed the **affinities** of your coach profile (see [part 11](#11-my-profile-your-coach-profile)) and the Network tab views.
- Below, the date of the last contact (debriefs excluded) and the **suggested next contact** (“2 November 2026 · 12 days overdue”, “15 January 2027 (in 2 months)”).
- Then two columns:
  - **Referred or introduced by**: the person who put you in touch, searched by name (same field as in the entry form), then “Referred” or “Introduced”. With the **source** (where the person comes from when nobody introduced them: fair, LinkedIn, workshop…) and the “Came through a referral” box (you were recommended to them).
  - **Has referred or introduced**: the people they put you in touch with. “+ Add a person” links a new one; the ✕ removes the link. With the “I asked them for a referral” box.

**Notes** (in the tab title, the number of entries with at least one note)

- **Keep in mind**: context, stakes, what to know (the former “Description”).
- **Next topic to raise**: shown in “To follow up” (“To pick up: …”).
- **What has changed**: what the person said was different, session after session. “Copy for a review” turns it into text to paste.
- **Notes from your exchanges**: one card per entry, with its “What we covered” and its “Notes”, newest first, with date and type. Clicking the date and type opens the entry card on top; closing it brings you back to the same place.
  - **Filters by type**: only the types present for this person, with their count (“Session 8”, “Debrief 3”…); “All” shows them all again.
  - **Collapse a note**: click its dot. Collapsed, it keeps its date and type, and its dot becomes a ring; another click expands it. “Collapse all / Expand all” acts on the notes shown. Handy to prepare a summary by keeping only the useful notes open. This state is kept **by this browser**: it is not in your notebook, so it does not follow you to another computer.

**Texts** (only if one of their entries has a summary or a transcript)

- All their **summaries** or all their **transcripts**, one after the other, read-only. The list on the left takes you to a session; the one you are reading is highlighted, with its markers. **Open** goes to the entry, to edit.
- **Search** covers all their sessions: the number of matches is shown per session, and for both summaries and transcripts.
- **Copy the summaries** (or the transcripts) takes the ticked sessions, in the order shown; each text starts with its date, type and title. After **Anonymise**, the copy is masked with the terms from their record: read it through before sharing.

**Terms** (as soon as the person has a session, a conversation or a text)

- One line per person or place to mask: all its **forms**, separated by commas (“Bertrand, Bertrand Morel, Bertie”), and **a single mask** (“[Manager]”). Accents, capitals and hyphens do not matter. An empty mask keeps the word as is. The button to the right of the mask suggests roles, or groups the line with another one.
- **Aa** (capital letter only): “Rose” is masked, “rose” stays.
- The same form cannot be in two lines: the notebook tells you and offers to move it. The person's own name is always in the list; only its mask can change.
- **To check** searches all their summaries and transcripts for names possibly missed, and for those spelled almost like a known name. Click a name to mask it, choose a mask or someone already known, or **Ignore**. Words **only seen at the start of a sentence** are kept apart, to be opened: a name can hide there. It does not find everything: a name shorter than three letters or written in lower case escapes it.
- **Paste a list**: one line per person, “Bertrand, Bertie = [Manager]”. **Import terms** takes a terms file from Transcrire; nothing you already have is removed.
- **Export the table** writes an **unencrypted** file, even if your notebook is encrypted. It is the key to the real names: keep it apart from the anonymised texts, and delete it afterwards.
- Terms are in your notebook, encrypted with it. Deleting the person deletes them too.

**Contract** (only for a person with at least one proposal)

- **Current contract**, if there is one: amount, length and progress, with the start, planned sessions and length, all editable.
- **Proposals**: every proposal made to the person, newest first, with sessions, length, amount and status (pending, accepted, declined). A click opens the entry card (amount, status, sessions); once saved, the person's profile updates.

**Bottom:**

- **Archive / Reactivate.** An archived person leaves the entry buttons and filters, but keeps their whole history.
- **Delete.** Removes the person from your notebook, after confirmation; the message says how many commitments, leads and referrals to this professional go with them. Their entries remain (your hours and statistics do not change), marked “Deleted person”. This is final.
- **See their entries.** Opens My entries, filtered on them.
- **Done.** Closes the profile.

Everything is saved as you type.

### Prepare the session

“Prepare the session” opens from the card on Today (your current clients, the one you have not seen for the longest first) or from the button at the top of a client's profile. It is the **Before** part of the next session: agreements, planned focus, plan, open commitments, what has changed, with the overall model and the latest notes to read again.

“Keep my preparation” stores it: it does not count in your hours, and you find it as you left it in the session entry, then it is cleared. A commitment status changed here is recorded when you save the session.

“Start the entry” opens the entry with the type, the person and your preparation. Commitments and leads still open also show in the Overview tab of the profile, even for an archived person; the “Prepare a session” card leaves out former clients (engagement ended, no follow-up). Deleting a person deletes their commitments, their leads and their overall model; your self-modelling notes stay, without a person.

### The Network tab (module ③)

The **Network** tab draws the people in your notebook and what links them. It is hidden without module ③ “Build my practice”. Nothing is entered there: everything comes from the profiles (circles, closeness, audience, topic, “Referred or introduced by”) and from your entries.

- **Four views.** **Circles**, **Audience** and **Topic** group people around hubs: one disc per group, with its number of members, and each person linked to their groups. A person with no group is linked to the grey “No circle” (or “Not specified”) hub. **Orbits** puts you in the centre (your logo, chosen in Settings > Appearance, or your initials without a logo): the rings show closeness (close, regular, occasional), the slices of the disc the circles, in proportion to their number of members. A person in several circles is placed in the first one, with short strokes towards the others. In the Topic view, a person with several topics is linked to each and becomes a bridge between them.
- **What each dot shows.** **Colour** shows the stage (network contact, invited, in conversation, proposal sent, client, engagement ended, supervisor); **size**, the number of exchanges. A **pale dot circled with red dots** needs a follow-up (contact frequency overdue, or no news for a while). A **gold outline** marks a **bridge**: a person in several groups. **Gold arrows** go from the person who referred to the person referred (dashed: introduced).
- **Options.** “Referrals” shows or hides the arrows; “Flag people to follow up”, the red dots; “Include archived and no follow-up” adds, in grey, archived people and those marked “No follow-up”, otherwise left out.
- **Hover and click.** Hover a dot: name, stage, number of exchanges, last contact, groups, follow-up, referred by. Click: their profile opens. Click a group: its members are highlighted, the rest fades; “Show all”, or a click on an empty area, brings everything back. You can drag a dot with the mouse while you look: nothing is saved, and the drawing is recomputed identically each time it opens.
- **Zoom and view.** The wheel (around the pointer) or the **+** and **−** buttons, top right of the graph, zoom; dragging the background moves the view; **⟲** resets it. Group names and first names move apart so they don't overlap, and big groups spread out more. Each time you open the tab, the zoom and any dragged dots go back to the original drawing.
- **On a large screen**, the graph takes the height of the window, without scrolling the page; the right-hand panel scrolls on its own, with the legend at the top; the notebook title steps aside to make room, and “+ Log time” moves to the top of the panel.
- **Large notebooks.** Beyond about sixty people, only the first names of bridges, people to follow up and the largest dots are written; the others appear on hover.
- **What your network shows.** The right-hand panel (below the graph on a narrow screen) draws four leads from the chosen grouping: **bridges** (“Ben links Entrepreneurs club and Former colleagues network”), groups **to warm up** (at least half of their members to follow up), **growth leads** (groups where nobody has yet experienced a coaching conversation: an invitation?) and **referral chains** (James → Anthony → Roman). A name opens the profile, a group highlights it.


### The directory of professionals (module ③)

To find who to refer a person to when their request is not for you: another approach (hypnosis, solution-focused coaching), or a request that calls for therapy.

- **Pro tab of the profile.** Tick “In my directory of professionals”, then note what they do in one sentence, their **professions**, **approaches** and **themes** (tags to search or create; themes reuse the words of your clients' topics), your **affinities** from 1 to 5 (approach to coaching, complementarity with you, personal affinity) and why to refer to them. Unticking the box removes the person from the directory without deleting anything. A **Pro** badge marks them in the list of people.
- **Referrals.** “→ I referred someone” or “← Someone was sent to me” records a dated card: the professional, the person (their profile, initials, or nothing), the theme and a comment. The Pro tab counts referrals **sent** and **received**; a person “referred by” this professional counts as received, only once. Referrals show as gold diamonds in the profiles' timeline, and the optional **Referrals** indicator counts them over the year.
- **Directory view.** Relationships › People › **Directory** lists the professionals (archived ones excluded), filtered by theme, approach or profession, or by the search; those covering the most ticked themes, then the best affinities, come first. “→ Refer” records the referral. From a person's profile, Situation tab, **“Who to refer to?”** opens the directory with their topics ticked.
- **Network.** Two more views, **Theme** and **Profession**, draw only the professionals. The “What your directory shows” panel gives the professions present on each theme (or the reverse), the **gaps in the directory** (your clients' topics that nobody covers) and the year's referrals.
---

## 9. Proposals and contracts

**Nothing is automatic**: you are the one who says whether a proposal is accepted.

1. Log a **proposal** (amount, planned sessions, commitment length). It is “Pending”.
2. It appears in **To follow up** as long as no action is planned for the person.
3. Change its status:
   - in **To follow up**, with the Accepted or Refused buttons;
   - or in **My entries**, the entry, Entry tab, Status: Pending, Accepted or Refused.
4. A person's **contract** is their **last accepted proposal**:
   - start: by default the proposal's date, editable on the profile;
   - end: the start plus the commitment length;
   - sessions done: the sessions between start and end.
5. As the end approaches, or at the last planned session, “To follow up” suggests you **plan the review**, once per contract.

Only proposals above €0 count in the commercial indicators: proposals, acceptance rate, revenue, average deal.

---

## 10. Grow: deliberate practice

The **Deliberate practice** tab is for choosing what you are working on right now, checking you are really doing it, and preparing your supervisions.

### Practice compass

- The radar chart shows **the share of your XP on each of your tracked skills**, relative to the skill with the most. Dotted, the same over **your last 30 days**: where you are investing right now.
- Next to each skill: its **level** and its XP total. The frame widens if needed: long names are never cut off. On a screen narrower than 1100 px, the “Current focus / Actions in progress” panel moves below the compass.
- **Manage my skills** (at the top of the compass) opens the list of your skills: label, **discipline**, tracked or not, **focus**, number of entries. It is the only place to manage them; the Settings block points there. The **Sales skills** skill is always there: it can be renamed, but not deleted. On the compass, it only appears with module ③.
- **Reorder**: drag a skill by its ⋮⋮ handle (with the mouse or a finger); with the keyboard, move to the handle (Tab) then use the ↑ ↓ arrows. This order is the one of the compass and of the entry form.
- **Delete** (✕): a skill never used disappears at once (“Cancel” brings it back). Otherwise, a window recalls what it carries (entries, XP, remarks, transfers, actions, focus) and lets you choose what happens to its XP:
  - **they become XP to assign again**: its entries go back to “XP to assign”; each remark written on it is added at the end of its entry's notes (“Name: …”); the transfers involving it are cancelled; its library actions move to “no particular skill”;
  - **they move to another skill**: in each entry, it is replaced by that one (the XP add up), its remarks follow, and so do its transfers and actions; it gives that skill its place in the focus.
  - A backup of your notebook is made just before (`sauvegardes` folder, or in the browser) and “Cancel” remains possible for a few seconds. An older copy of your notebook, merged later, brings back neither the skill nor its XP.
- Skills of the same **discipline** (NLP, Transactional Analysis, Systemic…) are grouped on the compass, under a coloured arc bearing its name. The discipline is free text: suggestions appear as you type.
- A skill with no XP stays at the centre, marked “no XP”.
- With fewer than 3 tracked skills, the compass becomes a simple list.

### Practice XP: totals, levels, transfers

In **Grow › Practice XP**, the **Practice XP** panel:

- **at the top**, on a row of three blocks: your XP earned in total, with their breakdown (“of which X assigned · Y to assign”), those of the last 30 days, and the **“XP to assign”** box (with the number of entries concerned; its ⓘ tooltip reminds you that these XP count for no skill until they are assigned). Old entries, from before the switch to XP, are included, as are the XP of your [experience from before the tool](#your-experience-before-the-tool). A click on this box, even at 0, opens the list of entries to assign, with a counter at the top; a click on an entry opens a **small assignment window** (the entry, its XP in two columns, Save, and a link to the full card); once saved, the entry turns **green** in the list and stays clickable while the list is open; it also shows, in red, the entries with **too much XP** after a change of length or type. At the top of this list, **Assign in bulk** handles many entries at once, your old ones for example: choose the types, the period and the skills; the preview gives the number of entries and XP; only what is left in each entry is assigned, in equal shares between the ticked skills, without touching what is already assigned. A backup is made first, and “Cancel” remains possible right after. Your declared experience from before the tool has its own hatched line, **“Before the tool”**, at the top of the list: a click opens its window, where its XP are split **in equal shares** between the ticked skills, **in proportions** you set, or stay **unassigned** (they then count in the total earned and in the XP achievement, for no skill, and are no longer flagged). Only the rule is saved: if you correct your volumes, the split follows;
- **for each skill**: its total (XP assigned in your entries, plus transfers received, minus transfers given), its **level**, a bar that **starts again from zero at each level**, its XP of the last 30 days and the threshold of the next level. All skills follow the same curve: level 1 at 10 XP, then 30, 60, 100, 150, 210, 280… (5 × L × (L + 1)), up to level 100;
- **Transfer XP**, collapsed by default (click its title to open it; it shows how many transfers you made): “Transfer N XP from A to B”, with an optional reason. A transfer moves XP already earned, without creating any: useful when you merge two skills, or when a meeting mostly served another skill. N cannot exceed A's total; an archived skill can be the source or the target;
- **Transfer history**: date, A → B, number of XP, reason. “undo” stays possible as long as B still has enough XP.
- **Click a skill** to open its history (see below).

### Current focus

- Choose **up to 3 skills** to work on. On the compass, their name is shown in white in a **burgundy pill** (likewise in the XP panel) and appear at the top of each entry, with an area to note what you notice.
- Removing a focus (×) pauses the actions linked to it. They stay in the library, with their history.

### Actions in progress

- **Up to 3 actions in progress.** An action is a precise gesture to try: “have them restate the goal in their own words”, “make at least one explicit challenge, and hold it”.
- Each action is linked (or not) to a skill, and to entry types: those are the entries where you will be asked whether you did it.
- Under each action: the last 10 answers (yes, partly, no) and the **success rate** (yes = 1, partly = ½).
- **change** replaces the action with another from the library (the old one is paused). **pause** removes it from entries without losing its history.

### Action library

- All your actions, kept forever: **in progress** first, then the others, **from lowest to highest rate**.
- Statuses: **in progress**, **paused**, **★ mastered** (when the gesture has become natural). Change it with the list to the right of the action.
- **Create from the search**: when the text you type matches no action exactly, a **“+ Create “…”** line appears below the results; **Enter** confirms it when nothing matches. It opens the new action form with the text already filled in.
- **+ New action** (empty search): its text, the skill worked on, the entry types concerned. It is added to the library, and moves to in progress if there is room.
- An action never used can be deleted (✕).
- Each library action also appears in the dashboard **action plan**, category “Deliberate practice”: creating it, renaming it, pausing it or marking it acquired here does so there too, and the other way round (see Action plan).

### A skill's history

By clicking a skill (compass, focus, or profile):

- its level, its bar, its XP total, its XP of the last 30 days and the threshold of the next level;
- a button to put it in focus or remove it;
- the actions linked to it, with their rate;
- **all your notes and all your supervision feedback**, newest first. Supervision feedback is right-aligned, in colour, with the date of the supervision and the person who supervised you. “edit” reopens the entry of a note.

### Prepare the next supervision

- All the notes where you ticked **“Keep for the next supervision”** arrive here, newest first, with what you kept from your self-modelling (success, difficult).
- At the top, add **free notes**, outside any entry: a question, a doubt, something you read.
- **Untick** those you do not want to bring up.
- After the supervision, write under each note **what you take from it**. “→ Turn it into an action” creates an action from what you kept.
- **Save the supervision** opens the supervision entry: the ticked notes and what you take from them are attached. Unticked items, or those you archive with one click (“Archive”), go to the **Archive** at the bottom, where “Restore” puts them back in the preparation; notes also stay in their skill's history.
- What you take from it reappears in each skill's history, as supervision feedback.

### Language of influence (module ⑤)

In **Grow › Influence**, with module ⑤: your register of **quotes** (with their author), **metaphors** (with an optional source) and **stories**.

- **Add**: “+ Quote”, “+ Metaphor”, “+ Story”. **Paste a list** adds several quotes or metaphors at once, one per line, the author after the last dash (“Know thyself. — Socrates”); duplicates are skipped. A notebook without quotes also offers **10 starter quotes** by classical authors.
- **A quote when you open**: when you open your notebook after it was closed, a quote or a metaphor fills the screen, alone. “**Skip**” becomes active after 3 seconds (Enter or Esc too). Nothing shows when you unlock the notebook after a lock, or when you reload the page. The “Show a quote or a metaphor when the notebook opens” box turns it off.
- **Draw**: the least seen items come first (“Seen” column), never one of the last 5 shown. An item you add starts at the lowest count of the others: it **joins the pack** instead of coming back at every opening.
- **Stories**: a title and **adjustable elements** for the whole notebook (by default Context, Trigger, Takeaway, VAKOG as boxes, Use). “Story elements…” renames, reorders, adds or hides them; a hidden element keeps its text.
- **Draw a story**: the title in large type, each element folded away. Tell it out loud, unfold to check, then “**I told it**”.
- **XP**: a story told creates a “**Training**” entry (deliberate practice, 5 minutes by default, i.e. 1 XP). A story written earns **1 XP per element filled in for the first time** (an entry of 10 minutes per element, which does not count towards your practice hours); editing an element already counted earns no more. The XP go to the chosen skill (“Training XP to”, or “Create “Language of influence””), otherwise they wait in “XP to allocate”.

---

## 11. My profile: your coach profile

**My profile** (your avatar top right, or a click on your logo top left) shows your coach profile; it was the Coach tab before 4.0.0. It is your own page, the one you can show: above your level, one line sums up the gist of your practice (coaching hours, deliberate practice, conversations), and your **victories** come first.

### Your profile

The **pen**, top right of the profile (or a click on your photo, or on a small +), opens your profile:

- photo (cropped round), name, title (e.g. “Leadership coach”), date of birth (for age);
- **coaching since**: leave empty to use the date of your first logged session;
- **micro-pitch**: one sentence on what you do and for whom;
- **label wording**: feminine, masculine or inclusive (this matters for French rank names; in English, ranks are the same for everyone);
- **training** (qualifications, certifications) and **background**: one line per item.

The header shows your title, your age and your seniority (“2.7 years of coaching (since March 2024)”).

### Rank and level

- **Each statistic has its own curve**, built on the path of a steadily practising coach. Their first year: 80 invitations, 24 people in conversation, 60 conversations, 12 proposals, 6 contracts, 80 paid sessions, 300 h of coaching. After that, their activity ramps up over two years.
- Levels follow this coach's seniority: level 10 ≈ 2 months, 25 ≈ 1 year, 30 ≈ 1.5 years, 40 ≈ 3 years, 60 ≈ 8 years, 100 ≈ 30 years.

| Statistic | Year 1 (≈ level 25) | Cruising pace | Benchmark |
|---|---|---|---|
| Coaching hours | 300 h | 300 h a year | 50 h = level 10 |
| Conversations | 60 | 60 a year | 2 to 3 meetings per person |
| People coached | 36 | 30 a year | |
| Paid sessions | 80 | 200 a year | |
| Deliberate practice | 400 h | 100 h a year | strong at first, flatter later |
| Supervision | 24 h | 12 h a year | 2 h a month at first, every two months later |
| Invitations | 80 | 100 a year | 10 invitations ≈ 3 people in conversation |
| Proposals | 12 | 12 a year | the 1st = level 5 |
| Clients and renewals | 6 | 10 a year | every signed contract counts, renewals included; the 1st = level 10 |

- **Revenue in two stages.** Up to €5,000 cumulated, steps: first euro = level 2, €100 = 3, €200 = 4, €500 = 5, €800 = 6, €1,000 = 7, €1,500 (one French minimum wage) = 8, €3,000 = 10, €5,000 = 12. Beyond that, your **best revenue over 12 rolling months**: €10,000 = 15, €30,000 (€2,500 a month) = 25, €60,000 (a full-time living) = 33, €100,000 = 50, €300,000 = 100. Your level never goes down; the current value of the last 12 months and its monthly equivalent stay shown.
- **Your overall level is the average of the levels of the statistics you have already filled in.** A statistic joins the average at its first entry (for example your first invitation).
- **Your rank changes every 10 levels**:

| Levels | Rank |
|---|---|
| 1–9 | Beginner |
| 10–19 | Apprentice |
| 20–29 | Practitioner |
| 30–39 | Seasoned practitioner |
| 40–49 | Experienced practitioner |
| 50–59 | Expert |
| 60–69 | Recognised expert |
| 70–79 | Go-to coach |
| 80–89 | Mentor |
| 90–99 | Elite |
| 100 | Legend |

### Practice compass, focus and actions

Since 4.0.0, the compass is no longer on the profile: it is in **Grow › Skills**, with your focus and actions in progress (see [part 10](#10-grow-deliberate-practice)).

### Statistics

Since 4.0.0, they are at the bottom of **Manage › Activity** (module ④); the profile only keeps the one-line summary above your level. Three columns, since the start of your practice. **Each statistic has its level**, up to 100, on the scale above:

- **Coach a lot**: coaching hours, conversations, sessions, people coached;
- **Practise deliberately**: deliberate practice hours, supervision hours;
- **Grow the practice**: invitations, proposals, clients and renewals, revenue, and **Sales skills** (the total of those XP, on the common XP curve).

Under each statistic: its bar towards the next level, and the value to reach. The bar starts again from zero at each level: it fills between the threshold you just passed and the next one.

### Achievements

In **Accomplishments**, your victories come first, as cards: the successes you proudly show to present your practice. Your **achievements**, more for your own motivation, show on demand (“Also show my achievements”):

- **automatic**: first session, steps of sessions, coaching hours (10 h, 50 h, 100 h… 10,000 h), people coached, paying clients (including the first contract), revenue signed, weeks in a row with at least one coaching meeting, deliberate practice hours, supervisions, invitations, **noes received** (“First no”, 10, 25, 50, 100), **practice XP** (100, 500, 1,000, 5,000, 10,000 XP), the **first level 5, 10 and 20** reached in a skill, and your “mastered” deliberate practice actions;
- **also automatic**: one achievement per completed roadmap chapter;
- **your victories**: the successes the tool cannot count on its own (a promotion won by a client, a first executive coached…). Add them with the block's +: an image (cropped square), a title, a date, a tier and a short story “to remember it”. Click a victory to see it large or edit it. Adding one is celebrated like an achievement.
- Each achievement has a tier: **Bronze**, **Silver**, **Gold** or **Legendary**. “NEW” flags those from the last 30 days.
- The **next 3** to unlock are shown, with what you have left.
- Video game theme: cards on three columns, the 9 most recent first (“See the others”). Professional theme: a timeline spaced by time, which scrolls.

### Affinities

A table crosses your **coaching hours** by **audience** (rows) and by **topic** (columns), from your clients' profiles (People tab). The 5 most frequent audiences and topics are shown. A cell of **50 h and more** is a **specialty**. A client with several topics counts all their hours in each (once only for their audience): a line under the table says so. Hours of clients whose audience or topic is not filled in are counted separately.

### Gold shield: your recorded hours

Just before your overall level, in the profile header (and, in the Video game theme, to the left of the level label under your photo), a **gold shield** shows what share of your hours (coaching, deliberate practice, supervision) is **recorded in entries**, logged day by day or imported as CSV, rather than only declared:

- **full**, with a tick, when everything comes from entries;
- **filled with gold from the bottom up** according to the recorded share, when part is declared;
- absent as long as you have no hours.

No text next to it: hover over it for the percentage and the details (hours entered, hours declared); a click opens [Your experience before the tool](#your-experience-before-the-tool), where the same information is written out, even without module ④. To complete it, import as CSV the years you only declared.

### Bring in your history

Were you coaching before using the tool? It all happens now in **Settings > Your experience before the tool** (see [below](#your-experience-before-the-tool)); “Edit my profile” points there with the “Bring in my experience” button. Two ways:

1. **Import your entries** from a spreadsheet: in Excel, “Save as” CSV, then “Import a CSV file” (also at the bottom of the page: “Import a CSV”).
   - “Download the template” gives a file with the right columns. The column names stay in French so the file remains compatible: Date, Type, Durée (length), Personne (person), Commentaire (comment), Notes, Montant (amount), Statut (status). Only Date and Type are required.
   - Accepted dates: `12/03/2024`, `12/03/24`, `2024-03-12`. Types: the labels of your types (Session, Conversation…). Lengths: as in the entry form (`1h30`, `90`, `1.5`).
   - Unknown people are created. Rows already present (same date, same type, same person) are ignored. A summary is shown before importing.
2. **Or declare your volumes** from before the tool, year by year or as a single total.

#### Your experience before the tool

The Settings card brings the CSV import and the declaration together. No entry is created: your follow-ups, profiles and network stay accurate.

- **By year** (default): choose the year you started (“You've been coaching since”), then fill in, row by row, your coaching hours, your deliberate practice hours (supervision included) and, among them, your supervision hours. “+ All volumes” adds sessions, conversations, people, supervisions, invitations, proposals, contracts and revenue. Rows run from your starting year to the first year that already has entries; for that one, a warning reminds you to declare only what is not entered. Empty years are ignored.
- **A single total**: one row and an “Up to” date. Your levels and XP are right, but Activity cannot show anything year by year. Switching from one to the other loses nothing.
- **Just starting**: as long as nothing is declared, “I'm just starting” says there is nothing to bring in.

These volumes count in your levels, rank, achievements (dated “before the tool”) and the banner totals; declared years show hatched in [Activity](#6-manage-activity). The hours earn XP by the rule for entries (10 min = 1 XP, × 2 for coaching, × 1 for deliberate practice, × 3 for supervision): they wait for you on the “Before the tool” line of “XP to assign”. At the bottom of the card, the gold shield and the share of your hours recorded in entries.

### Two themes

In **My notebook** (top right): **Professional** (sober, light) or **Video game** (dark, progress ring around the photo, stars, glowing bars). Profile colours are the same for every coach: all profiles read the same way.

---

## 12. Costs and real hourly rate

Settings in **Settings > Practice costs**.

- **Your cost lines.** For each cost: a description, a supplier and an annual cost. For example: professional liability insurance, continuing education, tools, fees. “+ Add a cost” creates a line, and ✕ deletes it.
- **The Supervision line**, fixed and not deletable.
  - You enter the **average price** of a supervision there.
  - Its annual cost is calculated from your entries of the year: each session's custom amount if there is one, otherwise the average price.
  - Sessions marked “unpaid” do not count.
- **The social charges line** (URSSAF in France), also fixed.
  - You enter your **average contribution rate**, as a percentage. This rate depends on your status and activity: check yours with the relevant body.
  - Its annual cost is this rate applied to your accepted revenue for the year. It counts as an expense and is deducted from your real hourly rate.
  - The calculation is based on accepted revenue, not on amounts actually received: it is an estimate.
- **Average annual expenses.** The sum of all lines, supervision and social charges included.
- **Breakdown.** A ring chart shows each cost's share, with supervision in its activity type's colour.
- **Expenses in the hourly rate.** Click the tile of the calculation you want to use:
  - **In full**: all the year's expenses are deducted from the first paid contract. The rate is cautious early in the year.
  - **Pro rata**: supervision already paid and social charges on revenue already accepted, plus the share of other expenses matching the year elapsed. The rate reflects the current pace.

  Each tile shows the resulting rate, for example “In full: €2/h”. The chosen tile is outlined and ticked: it is the one feeding the indicator.

**Real hourly rate = (accepted revenue − expenses) ÷ all your hours of the year.** Every hour counts, including unbilled time. The indicator's detail shows the supervision share and the expenses per paid contract.

> If you entered an “annual expenses” amount in an earlier version, it was carried over into a “Miscellaneous expenses” line, which you can break down.

---

## 13. Settings (⚙ menu)

All blocks are **collapsed by default**. Click a title, or the triangle before it, to open or close the block. Collapsed, each block shows a one-line summary. Your choice is remembered on your computer.

Blocks come in pairs, in this order; **My notebook** (the modules and the Essentials / All shortcuts, open by default) sits full width below Identity and Appearance, followed by **Your experience before the tool** (CSV import and declared volumes, see [part 5](#your-experience-before-the-tool)), shown whatever your modules. Some blocks only appear with their module (see [My notebook: the modules](#my-notebook-the-modules)); a block left alone on its row then takes the full width:

| Left | Right |
|---|---|
| **Identity**: practice name, tool name, motto, label wording (feminine, masculine, inclusive). | **Appearance**: logo (also used as the tab and window icon) and banner side by side, the 5 brand colours (Accent, Dark, Background, Grey, Blue), “Back to the default palette”. |
| **Security**: encryption, automatic lock, password, recovery key (see [part 14](#14-security-and-encryption)). | **Data storage**: linked folder, “Open another notebook”, “New notebook”. |
| **Activity types** (11 at most): order of importance by drag and drop (number 1 is at the base of the charts), colour, label, default length, **Person**, **Long notes**, **Counts in**. An added type can only be deleted if it has no entries. A renamed built-in type shows ↺ at the end of its row: it gives the type its original name back (for example “Networking”). | **Skills**: points to “Manage my skills”, on the practice compass (see [part 10](#10-grow-deliberate-practice)). |
| **People tracking**: “no contact” alert threshold, in days; how long “Later” lasts in To follow up (14 days by default). | **Indicators shown as banners**: choice of the 6 indicators shown at the top of the dashboard and Activity. |
| **Practice costs**, full width (see [part 12](#12-costs-and-real-hourly-rate)). | |
| **Share with a peer**: “Export a template without data”. | **Getting started**: show the roadmap, animated celebrations, “Replay the welcome”. |

A few details:

- **Counts in** decides which indicator a type's hours are added to: coaching hours, deliberate practice, business development or other. For a type you added, it also sets its XP: ×2 for coaching hours, ×1 for deliberate practice, none otherwise.
- **Session follow-up** (module ①): the agreements template, what you go over at the start of a session, and the entry types with session follow-up (sessions and conversations by default).
- **Long notes**: for the ticked types, “What came up” is written on several lines (the Enter key starts a new line), both when logging and in My entries. Ticked by default for networking only.
- **Person**: required or optional when logging. By default, required for meetings, invitations, conversations, proposals, sessions and debriefs; optional for supervisions and the types you add.
- **Type colours** automatically follow the palette and the order of importance, as long as you don't edit a colour by hand.
- **On a screen narrower than 1500 px**, Activity types and Skills stack one under the other.

At the bottom of every page:

- **Change folder**;
- **Export JSON**, which produces a complete copy (without summaries or transcripts);
- **Export CSV** (your entries) and **Export people (CSV)**: name, role, stage, circles (separated by “;”), closeness, frequency, referred or introduced by, source, audience, topic, contact details, last contact, next topic;
- **Import a JSON**;
- the version number and the **What's new** link.

---

## 14. Security and encryption

- **Turn on encryption**: Settings > Security. Names, notes, goals and photos become unreadable without your password. Existing backups are encrypted too, and so are summaries and transcripts, with the same key.
- **Recovery key**: given to you when you turn encryption on, to copy or download as a text file (in the language of the interface). Keep it **off the computer**, in a password manager or on paper. Without the password or the recovery key, nobody can reopen the data, not even the tool's author.
- **Automatic lock**: never, or after 5, 15, 30 or 60 minutes of inactivity.
- **Lock screen**: it offers to unlock with your password or your recovery key. With the recovery key, you then choose a new password. A link also lets you open another notebook.
- In Settings, you can also lock immediately, change your password, generate a new recovery key or turn encryption off.

---

## 15. Your data: saving, backups, recovery

- **Continuous saving.** Every change is saved within a fraction of a second. The status shows at the top right.
- **Nothing is ever blindly overwritten.** Before each save, the app rereads the file. If it was changed elsewhere (another window, another computer, another version), it **merges** instead of replacing:
  - entries from both sides are kept;
  - for the same entry changed on both sides, the most recent change wins;
  - deletions are respected;
  - for settings (costs, indicators, skills, profile…), only the changes actually made in each window are kept: a window left open for a long time can no longer erase what you entered in another.
- **Backup copies** in `sauvegardes/`:
  - one per hour, kept 48 h;
  - then one per day, kept 30 days;
  - plus a copy just before each merge.
- **Summaries and transcripts.** One file per session in the `seances/` subfolder, next to the notebook, encrypted with it. Its name is random: it tells neither who nor when.
  - Their previous versions are in `sauvegardes/seances/`, at most one per hour, kept 30 days. To restore one: **Import a JSON**, then choose it.
  - Deleting an entry or a person takes its texts with it; the files are erased 30 days later.
  - **Export JSON**, **Export CSV** and the template for a peer do not contain them. When you change computer or folder without syncing, copy `seances/` too.
- **Outdated version = read-only.** A version of the app older than the one that saved your notebook can no longer write it. A banner tells you so.
- **Import entries from a spreadsheet**: at the bottom of the page, **Import a CSV** (see [part 11](#11-my-profile-your-coach-profile), “Bring in your history”).
- **Recover lost entries.**
  1. At the bottom of the page, click **Import a JSON**.
  2. Choose a copy in `sauvegardes/`.
  3. Answer **OK (merge)**.

  Missing entries come back, without deleting anything. Lost settings (for example cost lines) come back too: missing lines are added, and an empty value is filled in from the copy.
- **Several notebooks.** Settings > Data storage > Open another notebook or New notebook. A folder that already contains a notebook is never overwritten by another one.
- **Without a linked folder**, data is only kept in this browser. A yellow banner then suggests choosing one.

---

## 16. What's new and versions

- **`x.y.z` numbering**: x = major version, y = new feature, z = fix. The version shows at the bottom of the page.
- **What's new screen.** On the first launch of a new version, a window presents what changed since your last visit, with buttons leading to each feature. The version already seen is saved in your notebook. The **What's new** link at the bottom of the page lets you see them again.
- **Updating is automatic.** On the next launch, a “New version available” banner may offer to reload. If in doubt, close and reopen the app.

---

## 17. Sharing with a peer

Just send them the address **carnet-de-coach.fr**. They install it in turn (see [part 1](#1-getting-started)) and start with “Start”. Their data stays with them, and yours with you.

To also pass on your setup (types, colours, skills, indicators) without your data, go to **Settings > Share with a peer > Export a template without data**, and send them the resulting file. Your peer then chooses “Import a backup or a template” on the welcome screen.

---

## 18. Troubleshooting

- **The app no longer updates, or behaves oddly.** Close it, reopen the address in Chrome or Edge, then reload with Ctrl+F5.
- **Yellow “Reconnect the folder” banner.** Click it and allow access. Choose “Allow on every visit” if the option is offered. If you renamed or moved your folder, click **Choose another folder** instead and pick it in its new place.
- **“Folder not found” banner.** Your folder was renamed, moved or deleted. Your entries are kept in the browser: click **Choose the folder** and pick it in its new place.
- **The old icon still shows in the Start menu or taskbar.** Uninstall the app (right-click the icon, or the window's ⋯ menu > Uninstall), then reinstall it from its address. Your data does not move: it is in your folder.
- **The new version does not appear.** Fully close the app and reopen it, or reload with Ctrl+F5. The number at the bottom of the page is the reference.
- **“Read-only” banner.** You are using a version older than the one that saved your notebook, for example an old copy of the app. Reload (Ctrl+F5), or open the installed app.
- **Entries have disappeared.** See “Recover lost entries” in [part 15](#15-your-data-saving-backups-recovery).
- **A summary or transcript does not open.** The tab says why (folder to reconnect, file missing, unreadable or encrypted differently) and offers what to do. An unreadable file is never changed or erased.
- **Forgotten password.** Use the recovery key on the lock screen.
- **Open another notebook or create a new one.**
  - If the app is open: Settings > Data storage.
  - If it is locked: click the link at the bottom of the lock screen.

---

## 19. Licence and use

The tool is published under the **PolyForm Shield 1.0.0 licence** (`LICENSE` file).

- **Free for every coach**, including for professional use: you can use it, copy it, adapt it and share it.
- **Not allowed without permission**: reselling it, or building a competing product or service from it (paid version, white label…).
- When sharing it, pass on the `LICENSE` file too.
- The source code is **open and readable** on [GitHub](https://github.com/ao-coach/carnet-de-coach). It is not “open source” in the strict sense, since the licence forbids competing use.

For commercial use (resale, inclusion in a paid offer, white label), contact Allan Oudomphong.

---

## 20. Version history

| Version | Date | Main changes |
|---|---|---|
| **4.6.0** | 24/12/2026 | **Terms to mask for each person**: Terms tab in the record, one mask for several forms, “capital letter only”, ignored words, grouping, undo. Same list in the “Anonymise” panel. Missed names searched in all their sessions, including near misspellings. Paste a list, import and export in Transcrire's format. Two copies of the notebook combine their terms without losing any. |
| **4.5.0** | 24/12/2026 | Two more tabs in session and conversation entries: **Summary** and **Transcript**. Paste, read again, search, jump to a moment of the session with the slider, **anonymise** before sharing. One file per session, next to the notebook, encrypted with the same key, with its own backups. Turning encryption on is safer. A notebook being replaced (another window, sync) is no longer mistaken for a missing one and overwritten. **Markers** in the transcript, added by hand or pasted as a list, shown above the slider. **Texts** tab in the person's record: all their summaries or transcripts one after the other, search across all their sessions, copy in one go. |
| **4.4.0** | 23/12/2026 | Entry in tabs: **Entry**, **Notes**, **Debrief**, in a single window to create, edit and prepare. Notes in three stages (before, during, after), formatted as you type; an **overall model** for each person with its versions; commitments not started, in progress, done or dropped, with their history, made by the person or by you; “What has changed”, to copy for a review; a look back at your focus; draft saved automatically in the notebook. |
| **4.3.1** | 24/12/2026 | Finishing touches: in a person's notes, the date of an exchange opens the entry card; windows without stutter; open commitments and leads in the Overview tab; former clients removed from “Prepare a session”; fuller deletion message; a story written keeps its XP but no longer counts as hours. |
| 4.3.0 | 16/12/2026 | Directory of professionals (module ③): **Pro** tab of the profile (professions, approaches, themes, affinities), dated **referrals** sent and received, **Directory** view and “Who to refer to?”, **Theme** and **Profession** views of the Network with the gaps in the directory, **Referrals** indicator. |
| 4.2.0 | 16/12/2026 | Session notes and follow-up: agreements (template in Settings, adjusted at each session), commitments and leads to explore carried over until closed, “Prepare the session” screen (Today, a client's profile, the entry); notes structured with text conventions (headings, separators, toggles and toggle headings, preview, full screen); self-modelling (success, experiment, learning; difficult → supervision; to improve → next session); free supervision notes and a restorable archive. |
| 4.1.0 | 16/12/2026 | Module ⑤ **Language of influence**: quotes, metaphors and stories in Grow › Influence, pasted list and starter quotes; a quote or a metaphor full screen when the notebook opens (least seen first); “Draw a story”, adjustable story elements, deliberate practice XP with the “Training” type. Coach level and rank top right (module ④). |
| 4.0.2 | 16/12/2026 | Fix: the top bar no longer covers “Log time” or the other windows; more festive level-up (confetti over the whole screen) and “New rank” on one line. |
| 4.0.1 | 09/12/2026 | Finishing touches: notebook name, logo and quote in the top bar, the space's tabs right below (breadcrumb removed); “Transfer XP” collapsed; game theme for XP without white backgrounds, shining bars; spacing on Today and statistics; “Piloter” translated “Manage”. |
| 4.0.0 | 09/12/2026 | Navigation in three spaces: the notebook opens on Today (markers, people to follow up, next action, three doors); Manage (dashboard, activity, my entries), Relationships (people, follow-ups, network), Grow (skills, practice XP, supervision); My profile behind the avatar, with the one-line summary and victories first; Settings and About in the ⚙ menu; theme and language in My notebook; compass fits on screen. |
| 3.5.3 | 09/12/2026 | Fix: a renamed or moved data folder is reported by a banner offering to choose it in its new place; “Choose another folder” on the reconnect banner. |
| 3.5.2 | 20/11/2026 | Fix: no more blank page at startup when the browser does not respond for the data folder; the notebook opens from its copy in the browser and offers to choose the folder again. |
| 3.5.1 | 16/11/2026 | Finishing touches. Achievements unlocked by declared experience are celebrated once, together (medals, level, rank). Game theme: gold shield inside the “Level” banner. “All volumes” table without scrolling on a narrow screen. About: “Write to me”. “How the tool is built” page up to date, with the modules. |
| 3.5.0 | 16/11/2026 | Bring in your experience. Settings > Your experience before the tool (and the “How long have you been coaching?” onboarding step): volumes by year or as a single total, without a file and without creating entries; they count in levels, rank and achievements, show hatched in Activity and earn XP to assign on the “Before the tool” line (equal shares, proportions or unassigned). Gold shield next to the level: share of hours recorded in entries. A single “Deliberate practice” category in the action plan; compass without overlaps, gold focus in the game theme; no more arrows under the tabs of a person's profile. |
| 3.4.0 | 15/11/2026 | Skills and action plan. My skills: reorder by drag and drop (handle, mouse, finger, keyboard); delete a used skill by choosing what happens to its XP (back to assign, remarks moved into the notes, or transferred to another skill), with a backup first, and no way back through an older copy. XP to assign: bulk assignment (types, period, skills, equal shares of what is left). Action plan: Network and Deliberate practice categories, suggestions in “Other…”, Paused status; deliberate practice actions and action plan kept in sync both ways. |
| 3.3.0 | 15/11/2026 | Person profile redesigned. Header: larger photo (menu on click), contact details to the right of the name, timeline of exchanges without debriefs. Overview (indicators, invested XP, action plan), Contact (aligned boxes, referrals in two columns), Notes (one card per entry, filters by type, collapsible notes remembered by the browser) and Contract (current contract, proposals) tabs. Several topics per person, as tags: the old value is migrated automatically, Network and Affinities updated. |
| 3.2.6 | 15/11/2026 | Display polish. Deliberate practice: skill in focus shown in a burgundy pill, compass labels never cut off and right-hand panel aligned to the top, XP header on one row, create an action from the search. Grow your practice: horizontal funnel, tiles in a row below, Sales skills with the number of rated entries. Orbits: your logo in the centre. About: “Stay in touch” card. |
| 3.2.5 | 15/11/2026 | My entries: three Info / Notes / XP buttons instead of “Card”, each opening the entry card on its section; Notes and XP turn green with ✓ once notes are written and XP assigned. Sorted by date, newest first, by default, and sortable by column with a click on its heading (second click: reverse order, arrow shown). |
| 3.2.4 | 15/11/2026 | Practice XP: the total earned is broken down (assigned, to assign) and adds up, old entries from before XP now counting as XP to assign. The “XP to assign” box opens the list, with a counter; a click on an entry opens a small assignment window, then the entry turns green. Panel skills and assignment grid in two columns. “Too many” visible again in the list and the card. |
| 3.2.3 | 15/11/2026 | Closing a changed entry card without saving asks for confirmation (also when closing or reloading the page): no more notes lost by mistake. Shortening an entry or changing its type once its XP are assigned asks you to correct the assignment (red dot on “Card” and a “too many” line in “Assign pending XP” if you postpone). |
| 3.2.2 | 15/11/2026 | Entry card: a “Card” button in My entries, before “What came up”, opens the whole entry in a wide window with collapsible sections (Info, Notes, Practice XP, Contract and cost) where everything can be edited; XP and Contract / cost columns removed from the table. “Assign pending XP” in the Practice XP panel. Confirmation before deleting an entry. |
| 3.2.1 | 15/11/2026 | Easier-to-read Network: graph sized to the screen, right-hand panel that scrolls on its own, big groups more spread out, names that no longer overlap, zoom and reset (wheel, buttons, dragging the background), same drawing every time. “Long notes” set per activity type. Action plan readable on a narrow screen, Settings balanced whatever the modules, compass without Sales skills without module ③, recovery key downloaded in the language of the interface, reliable review alert after an early renewal or a notebook merge. Module descriptions clarified (circles, contact frequency, follow-ups and levels stay in the core). |
| 3.2.0 | 14/11/2026 | Modules to pick and choose instead of simple or full mode: ① Coach a lot, ② Sharpen my skills, ③ Build my practice, ④ The game, with the Essentials and All shortcuts. Chosen at start-up (“What do you want to work on?”), in the “My notebook” menu top right and in Settings. Simple mode becomes Essentials, full mode becomes All. A hidden module loses nothing and stops flagging anything. Demo tour (all modules on) and roadmap follow the modules; “Switch on a module” mission. |
| 3.1.0 | 14/11/2026 | “What your notebook is for” screen in the onboarding (step 2) and at the top of the About tab. English version completed (messages, missions, reminders, older release notes). Three more questions in About (finding or fixing an entry, choosing your indicators, what's in Settings). Website rebuilt around the three values, new screenshots. |
| 3.0.0 | 14/11/2026 | Practice XP instead of 1-to-5 ease ratings: every meeting earns XP based on its length and type, to assign to your skills (focus first, shortcuts, unassigned XP flagged in My entries). Levels per skill, practice compass (share of XP and last 30 days), XP panel with transfers and history. Sales skills (0 to 5 XP and a comment after a meeting, an invitation or a proposal). Practice XP indicator, XP achievements, CSV export. Old ratings converted, with an automatic safety copy before the migration. |
| 2.5.0 | 14/11/2026 | Network tab (full mode): Circles, Audience, Topic and Orbits views, showing stage, number of exchanges, people to follow up, bridges and referrals; “What your network shows” panel (bridges, groups to warm up, growth leads, referral chains). The foundation of the approach: keeping your network alive. Demo enriched with ten network contacts. |
| 2.4.0 | 14/11/2026 | “Handle” in To follow up (done, cancelled, reschedule, later, comment). Contact frequency per person and regular follow-up, with “Prepare”. Person profile in Info, Notes and Interactions tabs: circles, closeness, referred or introduced by, next topic to raise, notes from exchanges. Pipeline from the invitation (Invited column), network contacts outside the pipeline. Network kept alive, People seen and Referrals indicators; level and total in the banners. Adjustable “Later”. CSV export of people. |
| 2.3.1 | 14/11/2026 | ↺ button in Settings to give a renamed built-in type its original name back. “Review or renewal” alert only once per contract. Delete an action from the action plan (✕, can be undone). |
| 2.3.0 | 13/11/2026 | Search for a person as you type (accents and capitals ignored, “+ Create”) in the entry form, My entries and the action plan. Networking at the start of the journey, with “What came up” on several lines. “Archived people” instead of “Archived clients”. |
| 2.2.0 | 11/11/2026 | Delete a person (their entries remain). Any length in My entries (“Other…”). Required person, set type by type. Level bars start again from zero at each level. |
| 2.1.0 | 09/11/2026 | Guided tour of the demo notebook: the approach in one screen, then the pages in nine steps; “Replay the tour” in the bar. The demo opens in simple mode. The small house opens the carnet-de-coach.fr website. |
| 2.0.0 | 11/2026 | Carnet de coach has its own website (presentation, approach, screenshots, FAQ, in French and English). New address: **carnet-de-coach.fr**, with the app at carnet-de-coach.fr/app/. Reinstall it from that address, then choose “I already have a notebook: open its folder” and select your folder; your data does not move. |
| 1.12.2 | 08/11/2026 | Direct link to the demo notebook (address ending in ?demo=1). The “Explore a demo notebook” link is hidden when your notebook is open. |
| 1.12.1 | 08/11/2026 | Home button (small house) left of the tabs. Instant language switch, without locking an encrypted notebook again. |
| 1.12.0 | 08/11/2026 | The app in English: an FR / EN button to switch language at any time; demo notebook and architecture page in English; English manual (README.en.md). |
| 1.11.0 | 08/11/2026 | Demo notebook (Camille Martin, a fictional coach), opened from the welcome screen. |
| 1.10.1 | 08/11/2026 | Commercial ease in Activity. The Contact stage becomes Met. Coloured Settings and About tabs. More compact welcome, on the notebook's green. Roomier person profile. Fix: an empty pill stayed visible at the top of the screen. |
| 1.10.0 | 08/11/2026 | About tab: welcome note, approach, architecture and FAQ. Counting your noes (invitation “They said no”, refused proposals) in Activity and as achievements. Person profile: drop-down lists for source, audience and topic; referral boxes. My entries shows the person's stage. Welcome with photo. Video game achievements on three columns. Approach refined: a cycle of set length, at a fair price. |
| 1.9.1 | 08/11/2026 | “Create your clients through relationships” page rewritten in six principles; pipeline stages clarified (coaching conversation, proposal meeting, referral). |
| 1.9.0 | 08/11/2026 | New 3-screen welcome, then a roadmap: one mission at a time, in 4 chapters, with “Show me”. Approach pages and pipeline stages linked to entries (“? The stages”). Celebrations of levels and achievements, at three intensities. Victories with image and story. “How the tool is built” page. |
| 1.8.2 | 07/11/2026 | Levels recalibrated: one curve per statistic, on the path of a steadily practising coach; supervision in hours; clients and renewals; revenue in two stages (steps, then best revenue over 12 rolling months); average of the statistics already filled in only. |
| 1.8.1 | 07/11/2026 | New level scale, on trial: each statistic compared with the pace of a steadily practising coach; overall level and rank = average of statistics. Rounded window corners again. |
| 1.8.0 | 07/11/2026 | Simple mode, switchable at any time (top-right button) and offered at first launch. Meeting notes in the entry form. Types in the order of the journey (Invitation › … › Supervision), wider entry window, ease on two columns. “To follow up” in People. Metrics becomes Activity. Fix: blue background behind “via …” in List view. |
| 1.7.0 | 06/11/2026 | Metrics: “Grow your practice” chart (funnel invitations → conversations → proposals → clients, conversion rates, revenue signed, average deal; monthly view) instead of the ease chart. Coach profile: automatic achievements and victories, audience × topic affinities (new person-profile fields). Bringing in history: CSV import of entries and declaration of totals from before the tool. |
| 1.6.1 | 06/11/2026 | No more examples from another coach's practice in the fields; a new notebook starts without pre-filled skills or motto. |
| 1.6.0 | 06/11/2026 | Coach tab: profile with rank and level (1 to 100), ease compass by discipline with focus and actions, statistics with levels; Professional and Video game themes; label wording. Skills managed from the compass. Fix: a window left open can no longer erase settings entered in another (three-way merge). Fixed cost lines without a padlock. |
| 1.5.0 | 05/11/2026 | Deliberate practice tab: ease compass (average of the last 5 ratings and trend), 3 focus skills, 3 actions in progress and an action library, notes per skill in each entry, a skill's history, supervision preparation with what you take from it. New Invitation type and Invitations indicator. |
| 1.4.0 | 04/11/2026 | New app icon. The tab and window icon uses the notebook's logo. |
| 1.3.4 | 04/11/2026 | Costs: average social contribution rate, applied to accepted revenue and counted as an expense. |
| 1.3.3 | 04/11/2026 | Timelines: dots of the highest-ranked types come to the front. |
| 1.3.2 | 04/11/2026 | Person editable in My entries (drop-down list), magnifier to filter. |
| 1.3.1 | 04/11/2026 | Custom amount per supervision: empty = average price, otherwise the amount entered takes precedence. |
| 1.3.0 | 04/11/2026 | Practice costs line by line, with ring breakdown, supervision calculated from paid sessions, “unpaid” box and choice of calculation by tile. New two-half person profile (contact icons, dated timeline, ease on all skills, action plan). My entries: tile next to the filters, tabs, years in descending order. Pipeline: larger cards. Collapsible blocks on the dashboard and in Settings, Settings reorganised. |
| 1.2.3 | 04/11/2026 | Tighter tables. Notes and summary before “What came up”. People: pipeline by default, selector before the search. Full user manual. |
| 1.2.2 | 04/11/2026 | Display adapted to the resolution: full width, charts sized to their frame, “To follow up” and priorities side by side on large screens. |
| 1.2.1 | 04/11/2026 | Supervisor stage, compact tiles, automatic phone spacing. |
| 1.2.0 | 04/11/2026 | Pending proposals in “To follow up”. Website instead of LinkedIn. Collapsible notes and contract in My entries. Fix: profile contact details sometimes not saved. |
| 1.1.2 | 04/11/2026 | What's new screen. Getting-started tour completed and readable on every screen. “Counts in” editable for every type. x.y.z numbering. |
| 1.1.1 | 04/11/2026 | In full / Pro rata button for expenses, with both rates side by side. |
| 1.1.0 | 04/11/2026 | CRM: person profiles, photo, stages, pipeline, contracts, “To follow up”. |
| 1.0 | 02/11/2026 | Version shared with peers: catalogue of 19 indicators, secure saving (merge, backups), 10 types, archiving, costs and hourly rate. |

---

## 21. About

The last tab, **About**, brings together:

- **what your notebook is for**, at the top of the tab: the three values shown when you start;
- **the welcome note**, the one from the first launch;
- **the approach** “Create your clients through relationships”, with the “Read about the approach” button;
- **how the tool is built**, with the “See the diagrams” button (see [part 22](#22-how-the-tool-is-built));
- **stay in touch**: follow what's new, support the notebook, write to Allan (an idea, an issue), as on the website;
- **frequently asked questions**, in three groups: your data, using the notebook, the tool.

The Settings and About tabs have their own colour, to set them apart from the working tabs.

---

## 22. How the tool is built

For the curious, and for anyone who wants to audit it: the **[How the tool is built](app/arch.html?lang=en)** page, shipped with the app, shows it in four diagrams, in English or French (FR / EN button).

- **Overview.** A single `index.html` file, with no server and no account: the app runs in your browser and makes no network call with your data. A small script (`sw.js`) keeps it available offline and installs updates.
- **Your data.** A single `coaching-data.json` file in the folder you choose: entries, people, settings, coach profile, deliberate practice. Summaries and transcripts each have their own file in `seances/`. A copy of the notebook is kept in the browser, in case the folder is temporarily unavailable.
- **An entry, from click to file.** Every change updates the screen, then is saved within a fraction of a second, after rereading and merging the file if needed.
- **Security.** AES-GCM encryption with your password, recovery key, hourly then daily backup copies.
