# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added

- Register for the beta from the website: leave your email address and an invitation follows when a place is free.
- A play and pause button in the middle of the launch film, and the portrait cut of it on phones.
- A 404 page with the Tomato mascot on it.

### Changed

- The download page is gone while the beta is invitation only. Tomato still updates itself as before.
- The help, privacy and terms pages are final rather than drafts, and all three name tomato@v-ai.org.
- A Tomato account now asks you to confirm you are 13 or older. The browser works without an account, as it always has.
- The website asks before it counts your visit, and keeps nothing in your browser if you say no.

## [0.7.0] - 2026-10-07

The agent is new in this beta. How often it succeeds on real sites has not been measured yet: it checks every step, asks before anything sensitive, and Stop always works.

### Added

- Ask the assistant to do something on the page in front of you, such as "add the blue mug to my cart and open the cart", and the model on your Mac makes a short plan and works through it one step at a time. Each step says what it expects to change, and Tomato checks the page did change before going on. The plan and each step show in a card in the chat, under your request. While you watch, the button or field it is about to use is outlined for a moment. When something does not work twice, it rethinks the plan once; if that fails too, it asks you. It stops after 60 steps or 30 minutes, not counting time it waits for you, and Stop ends it at once.
- The agent can paste formatted text, with headings, lists and bold, where the cursor is. It puts the text straight into the page and never touches your clipboard.
- The agent knows six sites by heart: Google Maps, Google Docs, Google Keep, Gmail, X and LinkedIn. Ask Maps for places near somewhere, directions with distance and time, or to leave a rating; ask Docs for a document with a title and it writes it and checks the saved text matches; ask Keep for a note. Anything the site skill cannot find, the agent works out for itself, step by step.
- A task that worked is saved, and asking for the same thing on the same site again replays it faster, checking every step. Settings has a new Saved runs section listing them, with Delete and Delete all. Saved runs never keep what a page said or what was typed, and private windows never save or replay one.
- Settings has a new Guardrails section for the agent. Seven rules are always on, each saying what it does. Ten switches let you choose more checks: confirm sensitive actions (on at first), ask before acting on each site, a separate agent profile without your sign-ins, keep your saved details out of forms, keep personal data away from cloud models, watch mode for email, bank and health sites, confirm downloads, a cross site check, no agent in private windows, and ask before using the cloud. Lower the limit for each task to as few as 1 step or 1 minute. Sites you always allowed are listed there, with Revoke and Revoke all.
- Before the assistant reads a page, Tomato checks it for text aimed at the assistant. On a Mac with Apple silicon and macOS 14 or later, a small model on your Mac does this beside a set of rules; it downloads with the assistant's model. On other Macs the rules do it alone. When a page looks like it is talking to the assistant, the task stops and shows you that text. Choose Stop, or Carry on without this text, which keeps it from the assistant.
- Each step the agent takes is checked against what you asked, without reading the page. A step on a site you never named, or one that would buy, send, post or delete when you did not ask, waits for you to choose Stop or Allow this step.
- The agent can work across tabs. Ask for two things at once, such as "open Wikipedia on Rome in a new tab, then the Colosseum in Maps", and it does them in order, opening, switching and closing tabs as it goes. Tabs it uses show a small AI mark and never go to sleep while it works, and the tab it is working in right now has a red edge with a band of red moving across it (still, with Reduce motion on). When it finishes, tabs with what you asked for stay open and the one with the answer is in front; tabs it only used to look something up close. It goes into or closes one of your own tabs only when your request names it, and it asks before going to a site your request did not name.
- The agent can stop and ask you something, such as what a note should say. Type your answer in the box on its card, or in voice mode just say it: your words are used exactly as you said them, never as a command. It waits as long as you need, and that time does not count toward its limit.
- When the agent is about to send, post, buy, delete or sign in, the island at the top of the screen opens with the confirm over whatever you are using, even a fullscreen app, on the display your pointer is on. It says exactly what will happen: the action, the site, the button it will press and the text it will send. Allow or Deny there or in the assistant panel; the first answer counts, and Escape denies. In voice mode Tomato reads the confirm aloud and takes only its action word, such as "post it"; purchases and sign ins still need a click. A confirm never turns into a yes on its own.
- Every task is now a card in the chat, under your request: its plan as a checklist with the tab each part works in, the step in progress, Watch or Background, and when it ends, its answer and the tabs it kept and closed. While it runs, a slim strip at the top of the panel keeps the current step and Stop in reach however far you scroll. In the background, Show me brings the task's tab back.
- When a page's structure is not enough, such as a game board drawn as a picture, the agent looks at the screen instead. First it asks Fara, a model that runs on your Mac, then the model behind your Claude or ChatGPT key, and if neither can do it, you. The cloud model gets one screenshot of the tab with passwords, card numbers and codes blacked out, and with Ask before using the cloud on, the agent asks you first. The card shows who is doing each step: the page, Fara, Claude or ChatGPT, or you. CAPTCHAs, sign ins and codes always come to you, with Carry on and Stop.
- Settings under Assistant can download Fara (6.4 GB, Macs with Apple silicon, English only). It is off until you download it. On Macs with less than 32 GB, the assistant's main model steps aside while Fara works, so those steps are slower.
- The agent can now read and use parts of a page that come from another site, such as payment boxes and embedded invitations.

### Changed

- A sleeping tab keeps its site icon, with a small moon on its corner, so you can still tell which site it is. A frozen tab shows a snowflake the same way.
- The island under the menu bar has a close button in its corner while it listens, shows an answer or shows home. Closing it while it listens stops the microphone, as Escape does, and the island goes away at once instead of showing Listening for a few more seconds. A confirm keeps only Allow, Deny and Stop.
- "Click the search button" is now a one step task for the agent on your Mac, so it understands what you mean rather than matching words.
- Asking for something while a task runs offers to queue it, whether you are watching the task or it runs in the background.
- A background task now shows in its card in the chat, and the step log at the bottom left of the window is gone.
- The assistant panel is simpler. The Assistant and Help switch is gone: ask how to use Tomato in the same box and it answers from Tomato's help. Clear and Past conversations sit together at the top. The model you are using now shows in the box where you type; click it to switch between the local models and Claude or ChatGPT, to download a size you do not have yet, or to add your key.
- Questions about a page read up to 48,000 characters of it, four times as much as before. Several tabs asked about together share that amount.
- In voice mode the agent speaks only to ask you something, to confirm a step and to give its result, in a sentence or two. A task starts with a sound instead of words.

- The assistant on this Mac now runs Qwen3.5: the 2 billion size on Macs with less than 16 GB, the 9 billion size on 16 GB and up. It reads far more of a page at once. Settings under Assistant warns before the larger size on a Mac with less memory.
- The agent asks before it acts by your Guardrails, not before every step on Macs without the old safety check. Asking before acting on a site is now a switch, off at first.
- The agent counts every step on a sign in page as signing in, so with Confirm sensitive actions on it asks first. It never types or pastes into a password, card or code field, and never opens or uses a site on Tomato's phishing list, even with the browser's own protection off.
- The agent can work in a private window unless you turn on No agent in private windows.
- With Keep personal data away from cloud models off, as it starts, a cloud model gets the facts a question needs from the kinds you switched on under Assistant without the review card first. Turn the switch on to see each fact before it goes.
- When you compare tabs, Include anyway brings in a flagged tab without the text that looked aimed at the assistant.
- Auto capture now learns from the text of pages on every Mac, checked first, and suggestions on the new tab show newest first.

### Removed

- The Laya safety check, its download and its switch. Its files are deleted from your Mac once the new page check and the assistant's model are both ready.

### Fixed

- Private windows now keep their own cookies and sign-ins, and forget them when the last private window closes. Before, a site opened in a private window could see that you were signed in to it in a normal window.
- Signing in to Google, or any site that offers a passkey from your phone or a security key, no longer closes Tomato. macOS now asks once whether Tomato may use Bluetooth for it.
- Tomato no longer closes when its connection to the assistant's model on your Mac fails, such as five minutes after the assistant last checked a page for text aimed at it.
- A long address or search stays on one line in the address bar and scrolls sideways as you type, as in Chrome, instead of breaking onto a second line.
- Video calls work. When a site such as Google Meet asks for your camera or microphone, Tomato asks you under the address bar, remembers your answer for that site, and then lets macOS ask once. Before, every site was refused without a word. Settings lists the sites you answered, and removing one makes it ask again. Private windows ask every time and remember nothing. Sharing your screen is not available yet.
- The Talk keys and the Speak buttons ask for the microphone the first time you use them, after saying why, instead of failing. If you said no before, Tomato offers to open the right page of System Settings. If the microphone stops while you talk, for example when a call in another app changes it, Tomato stops and says so instead of listening to nothing.

## [0.6.0] - 2026-10-05

### Added

- Every keyboard shortcut can now be changed in Settings under Shortcuts. Tomato tells you when keys are already taken and offers to swap them, and Reset puts any shortcut back. Command / shows every shortcut in one list, also in Help.
- More of Chrome's shortcuts work: Stop (Command .), Save Page As (Command S, as one file or as HTML), Use Selection for Find (Command E), Bookmark All Tabs (Shift Command D), Reload Ignoring Cached Files (Option Command R), full screen (Control Command F), and the JavaScript console, View Source and Inspect Element.
- Search Tabs (Option Command K) finds any open tab by its title or address and switches to it.
- Shortcuts with nothing else to show, such as Bookmark All Tabs, say what they did in a short note at the top of the window.
- Meet the tomato: the logo comes alive in the toolbar and beside the assistant's title. It breathes, blinks and watches the pointer, perks its leaves up when you open a menu, moves its mouth as Tomato reads aloud, and reacts when things go well or wrong. Click it to open the assistant. It offers the odd tip, at most one every ten minutes. Choose its speed, how much it moves and its personality in Settings under Appearance, or hide it. With Reduce motion it holds still.
- Voice mode: run Tomato by voice. Turn it on in Settings under Voice, by right clicking the microphone in the toolbar, or with Option Command V. Click the microphone or tap Option Space, say what you want, then click or tap again. "New tab", "open youtube.com", "go back", "scroll down", "dark mode", "bigger text", "ask what this costs", "that was helpful" and many more work straight away, and Tomato says what it did. Say "what can I say" for the list.
- Say "show numbers" and every link in view gets a number; say "open 4" to follow it. "Open the second result" and "click learn more" work too.
- When the assistant asks before sending, posting or deleting, you can answer by voice with the exact words it shows, such as "send it". A plain "yes" is never enough, and signing in or paying always needs a click.
- If Tomato is not sure what it heard, it does nothing and offers the three likeliest commands. Privacy, passwords and account settings cannot be changed by voice; Tomato opens the right page instead. Your voice is turned into text on this Mac and never recorded or sent anywhere.
- Hold Option Space to talk from any app, not only Tomato, and let go to send, or tap it once and tap again when you are done. Commands like "open youtube.com" work straight away, even with voice mode off. The other app never sees the key. Turn it off, or change the keys, in Settings.
- A new island at the top of your screen shows what Tomato hears and what it did, above whatever app you are in, with the tomato beside it reacting as it goes. When Tomato did something behind your other windows, Show takes you there. Press Control Option Space to open it and type a question; Escape hides it.
- "Hey Tomato": an optional wake word, off until you turn it on in Settings under Voice. Choose "Hey", "OK" or "Hello Tomato" and how easily it wakes, and test it first. Tomato explains before it starts listening, macOS shows its microphone dot while it does, and what it hears is turned into text on your Mac and never kept. It pauses in Low Power Mode, while your screen is locked, while another app is recording and while Tomato is talking.
- The agent now clicks and types the way you do, and checks that each step really changed the page. When nothing changed it stops and asks: try again, carry on, or stop. It never presses send, buy or delete twice.
- Ask the agent to press something by name: "click the Menu button", "press Subscribe", typed or said. Numbered buttons and fields from "show numbers" work too. When it is not sure which one you meant, it shows the three likeliest and does nothing until you pick.
- Run an agent task in the background with Option Command G, the switch on its card, or "run it in the background". Its tab steps out of the way, a small log at the bottom left shows each step, and Show me brings it back. If it needs your answer, the log, the island and a notification all say so.
- Agent tasks on X and LinkedIn now work.
- Turn a page into a table: say or type "make a table of products with price and rating", or right click a page and choose Extract…. Check the columns Tomato suggests, change them if you like, and every row is checked before it shows. Add more pages from the same site, which Tomato reads politely and without your sign in, then copy the table or save it as CSV or JSON in Downloads. Clearing the chat deletes it.
- See your newest Gmail on the new tab, one line each, written by the model on your Mac. Add up to five accounts in Settings under Connected services with a Google app password, which stays in your Mac's Keychain. Tomato only reads: mail stays unread, and nothing is sent, moved or deleted. Turn on notifications for new mail if you like.
- The menu bar helper now lives at the top of your screen. Click the tomato in the menu bar, or press Control Option Space, and the same island opens whether Tomato is open or closed: your newest mail, what the agent is doing, and a box to ask. Click the tomato in it to talk. Choose which display it uses in Settings under Appearance. The helper stays on or off across updates.
- Download the model that runs on your Mac from Settings under Assistant, not only from the assistant panel. Each size says how big it is and which one suits your Mac, with Cancel while it downloads and Remove once it is there.

### Changed

- Tabs, the tab bar and the address bar have squarer corners, and tabs are a little taller, to match the rest of Tomato's design.
- The assistant no longer asks you to pick what you meant from a list. When it can tell, it just does it; when it cannot, it says so plainly and asks you to say it again in other words.
- Spoken commands understand everyday phrasing, such as "turn on light mode from settings" or "can you open YouTube for me".
- Tomato remembers the last five minutes, so follow ups work: "go back to that tab", "open it again", or "summarise that page" after opening one. It is kept on your Mac only, never saved, never from a private window, and gone after five minutes. Say "forget that" or "forget everything", or turn it off in Settings under Assistant.
- Go to a tab you already have open by naming it: "open the booking.com tab" or "switch to booking.com". If it is not open, Tomato opens it and tells you.
- Open and close Tomato's panels by voice: "open the assistant", "close the assistant panel", "show bookmarks", "hide notes", or just "close it". Pages open the same way, such as "open history", "show downloads" or "keyboard shortcuts".
- The menu bar helper is on from the first launch of a new install, so the island is there even with the browser closed. Updating keeps it as you left it, and Settings under Menu bar helper turns it off.
- The star button for the assistant is gone from the toolbar; click the tomato instead. The star comes back only if you hide the tomato.

---

## [0.5.0] - 2026-10-03

### Added

- Messages: chat with other Tomato users, encrypted on your Mac before anything leaves it, so Tomato's server only ever holds scrambled text and deletes it once delivered. Turn it on in Settings under Messaging (it needs a Tomato account), choose a username, and share your invite link. Nobody can message you until you accept their request, and you can block anyone.
- Your messages reach every Mac you use. Anything you send while offline waits and goes, in order, when you are back; a message that cannot be delivered says why and offers Retry. Delivered and Read show under each message, and you can turn read receipts off.
- Check you are talking to the right person: each chat offers a 20 digit code to compare in person or on a call, then Mark as verified. If either of you adds or removes a Mac, the chat says so and asks you to check again.
- Share the page you are on as a card, from the toolbar's Share button, the page's right click menu, the File menu or the Messages compose box. You see exactly what will be sent first, and a card you receive loads nothing until you open it.
- Search your chats on this Mac, mute or archive a chat, and delete a chat for yourself on all your Macs. Notifications name only the sender unless you choose to show the first line.
- Ask the assistant to draft a reply, and it shows the draft for you to send yourself. Ask it about a chat, such as "what did Sam say about Friday?", and only the model on this Mac reads it.
- Settings lists the Macs on your account with Remove. Signing out tells you how many messages are still waiting and clears this Mac's chats.
- A tomato in the menu bar, if you want one. Turn it on in Settings under Menu bar helper. It starts when you log in and works with the browser closed. Click it and the tomato drops down on a rope and swings to a stop; drag it to swing it, or press Escape, click elsewhere or click the menu bar tomato again to reel it in. With Reduce motion on in System Settings it simply fades in. Right click it for Open Tomato, Settings and Quit helper. Tomato turns it off after each update, so you choose again. If macOS has not yet allowed it to start, Settings says so and opens the right page of System Settings for you.
- Talk to the menu bar tomato. Click the hanging tomato and say what you want, and the words appear as you speak. "Open YouTube" opens it in Tomato. "Note this down: buy stamps" saves a note, and "Add a reminder to call my daughter on Sunday at five" adds it to your Tomato list in Reminders, both with Undo and both with Tomato closed. "Search for train times" searches, a question goes to the assistant, and something to do on a website goes to the assistant too, which asks before it does anything there. If Tomato did not understand, it says so, does nothing, and offers Try again, Search the web or Ask the assistant. Your voice is turned into text on this Mac and never recorded or sent anywhere.
- Tomato can block ads and trackers itself, with nothing to install. It is off until you turn it on, and the first launch offers it in plain words. Once on, a shield appears in the toolbar: click it to switch blocking off for the site you are on, in two clicks, and those sites are listed in Settings where you can take them off again. If you leave blocking off and open a page stuffed with trackers, Tomato says so once and offers to turn it on, or to stop asking.
- Blocking happens entirely on your Mac. No address of anything you load is sent anywhere to decide whether to block it. Tomato ships the filter lists, so blocking works the first time you switch it on with no network at all, and refreshes them once a day while it is on. A list that comes back damaged is ignored and the working one stays.
- A new Open source notices page in Settings, under About Tomato, names the open source work Tomato is built on and the terms it is used under.
- Background tabs look after themselves. A tab you have not opened for five minutes stops running, and after twenty it closes its page and gives the memory back, showing a moon beside its name. Click it and it comes back where you were reading. It never happens to a tab playing sound, on a call, downloading something, being used by the assistant, or holding something you typed.
- Right click any tab for Refresh, Duplicate, Freeze, Sleep, Never sleep this site and Close. Freeze and Sleep tell you why when a tab cannot do either.
- Sites that should always stay awake, such as a team chat, go on a list in Settings under Performance, where you can take them off again. Sleeping can be switched off there altogether.
- Low RAM mode, under a new Performance group in Settings. Off until you turn it on. It runs fewer page processes, so Tomato uses less memory on a Mac with 8 GB or less, and pages may take a moment longer to switch between. It starts the next time you open Tomato, and it never puts two sites in the same process where Tomato keeps them apart for safety.
- Tomato stops loading pages you have not opened when the battery drops below a fifth, or when your Mac is short of memory. It picks up again on its own.
- Tomato no longer asks Google for an on device AI model, and no longer sends the signed in account check that Chromium makes with nobody asking. Certificate revocation data keeps updating, so dangerous certificates are still caught.
- Clear chat in the assistant panel gives you a fresh start. Your earlier questions stay under Past conversations, and choosing one brings it back.
- Rate any answer as Helpful or Not helpful. Not helpful asks what went wrong and offers to try again. Ratings stay on your Mac, and Settings under Assistant shows the last 30 days and lets you delete them.
- Settings under Assistant lists what the agent did lately and how each task ended, including ones you said no to and ones it stopped to keep you safe. Delete history clears the list and keeps the sites you allowed.

### Changed

- Arrange the toolbar your way. Drag a button to move it, or right click it and choose Remove from toolbar. Customize toolbar… lists every button with a switch to show it and Move up and Move down, so it all works from the keyboard too. Back, Forward, Reload, the address bar and your profile stay where they are.
- The assistant, bookmarks, tasks and notes panes open at a third of the window. Drag their left edge to make them wider, up to half the window, or narrower; double click the edge to go back to a third. Tomato remembers the width.
- The assistant's input is tidier: Summarise, Action items and Compare live in one quick actions menu beside Speak, and the attach, Speak and Send buttons are smaller.
- Buttons with words are slimmer throughout Tomato, and just as easy to press.
- When the tab bar is full, sleeping and frozen tabs show just their icon, leaving more room for the titles of the tabs you are using.
- In Knowledge, choosing an item opens its details right under it, like an FAQ answer; choosing it again closes it.
- A saved thing's card on the Knowledge map closes from the × in its corner.

### Fixed

- The Knowledge screen opens at once and no longer slows down the whole Mac. Its map had been redrawing itself for half a minute or more after opening; it now settles before it appears. A large knowledge base shows its 300 newest items on the map, and the list loads 50 at a time with Show more.
- On the Knowledge map you can drag a saved thing, or drag the empty space to move the whole map, and the map keeps up with your pointer. Clicking a saved thing opens its card again, and the card's Close shuts it without an error.

---

## [0.4.0] - 2026-10-02

### Added

- A knowledge base that lives only on this Mac, in a file locked with a key kept in your Keychain. Select anything on a page, right click, and choose "Remember this", or press Command Shift R to save the page you are on. Tomato shows you exactly what it stored, which of the four groups it went in, and an Undo that removes it completely.
- A Knowledge screen at Command Shift K with three views. Map draws everything Tomato knows about you as a space you can drag: you in the middle, a node for each group, then every saved thing with the links between them. Browse lists the same items by group, by date and by text search. Settings is where you move or remove the lot.
- Notes beside the page. Press the pencil in the toolbar, or Command Shift E, and write; every keystroke saves itself, and nothing is lost when the panel, the window or Tomato closes. Link a note to the page you are on and its title takes you back there. Dictate into it, search it, and export one note or all of them as Markdown files in a folder you pick.
- Say "remember that I'm allergic to peanuts" and it is saved, in the group it fits, with the assistant switched off if you like. Nothing you say goes to a cloud model.
- Move your knowledge base to another Mac. Export writes one locked file and shows you 24 words once; those words are the only way to open it, and Tomato keeps no copy. Import asks for them, and a wrong word, a damaged file or a file from a newer Tomato changes nothing.
- Auto capture, off until you turn it on. Pick which of the four groups Tomato may fill, exclude any site, and pause it from the toolbar. It reads only pages you visit in a normal window, never an incognito one, never a password field and never anything you typed into a form. It runs on this Mac. A review list shows everything it picked up, and you can remove one item, everything from a site, or everything from today.
- The assistant can draw on what you saved. With the model on this Mac it uses it freely and nothing leaves. With a cloud model, four new switches in Settings decide which groups may ever be offered, all off to begin with, and you see, edit and trim the exact list of facts before anything is sent. Settings keeps a record of what went, to whom and when, and lets you delete it.
- Suggestions on the new tab that come from your own notes and projects, each one saying why: "Because of your note in Lisbon trip". Insights groups your time by the topics you saved.
- Ask for a dashboard in your own words, such as "show my reading this month by topic". Tomato works out the shape and counts every figure itself from what is already on your Mac. Save it live, so it counts again each time you open it, or as a snapshot that keeps its numbers. Every chart has the same numbers as a table beside it.
- The agent works in X and LinkedIn through their websites: read your timeline, feed, notifications and messages, and draft posts, replies, comments, likes, reposts, follows, connection requests and messages. Everything public or outgoing is confirmed first, several at a time arrive as one list with a box for each, and only what you tick happens.
- Connect Notion and GitHub in Settings, under Connected services. Tomato reaches only the Notion pages you share with it, and on GitHub it reads your notifications and issues. Adding an entry, adding text to a page, commenting on an issue and opening one all show you the exact change first.
- Anonymous performance reports, off until you turn them on, under their own switch. They carry how much memory Tomato used and how fast it started, grouped so they cannot be traced to you, and Settings shows the last ones exactly as they were sent.

---

## [0.3.0] - 2026-10-02

### Added

- Ask the assistant to compare the tabs you have open and get one answer: what they agree on, where they disagree, and what only one of them says. Every point names the tab it came from, and a click takes you there. Tabs it cannot read are listed with the reason.
- A safety check that runs on this Mac watches the assistant work. It reads each page before the assistant does and stops if the page is trying to give instructions to an AI, it checks each step against what you asked for, and it asks you first whenever it is unsure. It needs a Mac with Apple silicon and macOS 14 or later, and Tomato downloads it, 0.58 GB, only after you turn the assistant on and agree. On any other Mac the assistant simply asks before every step on a website, and says so.
- Tasks live in Apple Reminders, in a list called Tomato. A Tasks button beside Bookmarks opens them beside the page: add this page, tick one off, set or clear a due date, and Undo straight after adding. Say "add this to my tasks" and it is added with the page title and address.
- Ask for time to do a task and Tomato finds free blocks in your calendar, showing the date, times, time zone and which calendar each would go to. Nothing is written until you accept a block, and Tomato never changes or deletes an event you already have. It checks again just before it writes, so a meeting added meanwhile cannot be written over.
- Connect Google Calendar and Google Drive separately in Settings, under Connected services. Calendar busy times join your Apple ones when Tomato looks for free time. Drive reads only the files you pick, and can save a comparison or a summary as a new document. Sharing or deleting a Drive file always asks first.
- With a site grant, the assistant can work in Gmail and Google Keep: find and summarise email, draft a reply, turn an email into a task or a time block, and make or find notes. Sending, forwarding, deleting and sharing always ask first, and several of them in one request arrive as one list with a box for each, so only what you tick happens.
- Claude and ChatGPT now work with your own key. Add it in Settings, under Assistant, and pick which model answers. Your key is checked before it is saved and is kept in the Keychain.
- Nothing personal reaches a cloud model unless you switch its category on. When a question needs your history, your insights or your calendar, Tomato shows the exact sentences it would send and lets you edit or remove any of them before anything goes. What was sent is listed on the My data page.
- A Trends screen shows where your time online goes: per day and per site, by topic, how this week compares with last, and when you focus or drift. Every chart has a table with the same numbers, and all of it is worked out on this Mac.
- The new tab suggests things to pick up again from your own reading: pages on what you are reading now, open tabs that look like one project, and articles you started but did not finish. Each one says why it appeared and can be dismissed.
- Speak to Tomato for all of this. Say "add this to my tasks", "schedule time for this tomorrow" or "compare my open tabs". Spoken answers are read back, dates are repeated in full, and accepting a calendar block or confirming something still needs a click or a key.
- macOS tells you when an answer is ready, the assistant needs you, a task finished or an update is waiting, but only while you are in another app. The notification never shows what the answer says. Turn it off in Settings, under General.
- A volume slider for Tomato's own sounds, in Settings, under Appearance.
- Help and frequently asked questions, a privacy policy and terms of service, all reachable from Settings, under About Tomato, and on the website.

### Changed

- Tabs down the side are now a dock: a narrow column of site icons that grows under your pointer, centred, with a button at the end to open a new tab. Point at one tab and only that tab opens, showing its name, mute and close.
- The tab bar and toolbar are tighter, so pages have more room.
- Scrollbars on Tomato's own screens are thin and quiet, showing while you scroll or point at them and fading away after.
- Help, the privacy policy and the terms are reached from About Tomato rather than taking their own places in the Settings list.
- Signing in and signing out now say so.

### Fixed

- A tab's spinner now turns only while the page itself is loading. Adverts and other frames loading inside a page no longer make it spin.
- A voice you add in System Settings shows up in Tomato straight away, with no need to restart it.
- Time online is now counted by this Mac's own day rather than by UTC, so a day no longer turns over in the evening.

---

## [0.2.0] - 2026-10-01

### Added

- A Bookmarks button beside the Assistant button opens your bookmarks in a pane beside the page. Open, rename or delete one there, with Undo delete. Only one pane shows at a time.
- Command click a link, or click it with the middle button, to open it in a new tab behind this one. Command Shift click opens it in front. This works on websites and on Tomato's History, Bookmarks and new tab.
- Command click tabs to choose several for the assistant. It then reads every tab you chose. A plain click on a tab clears the choice.
- Back and Forward now move between Tomato's screens and websites in the same tab. Settings and the other screens open in a new tab when a website is showing, and in the same tab when a screen or the new tab is showing.
- Lists in Tomato's own screens, such as Page size in Settings and the model on the new tab, open Tomato's own menu. Use the arrow keys, Home, End or the first letter of a choice, and Escape to close it.
- While the assistant's model downloads, the panel shows Processing and how much has arrived, such as "Downloading 1.2 of 2.5 GB", just above Cancel download.
- Things that are not built yet carry a "Coming soon" tag, such as the Assistant section in Settings and Claude and ChatGPT with your own key.
- The Ready orb on the new tab and in the assistant panel now holds still, so an idle Tomato uses less power.
- This version has an Intel Mac download as well as one for Apple silicon. On an Intel Mac the assistant's model runs on the processor, so its answers come more slowly.
- New tabs greet you by name. Tomato asks what to call you when it first opens, and you can change the name on the Account page.
- Tabs down the side now rest as a narrow column of site icons and open over the page when you point at them.
- The profile button opens a menu with an icon for each choice, and the arrow keys move through it.
- Sign in has a new look, and the emailed code goes into eight boxes. Paste the code into any box to fill them all.
- Tomato plays soft sounds when you click, switch tabs or get an answer. Turn them off in Settings, Appearance.
- Tabs now show each site's icon in a new tab strip that moves under your pointer, and the chrome follows the light or dark theme. A profile button opens your account and settings.
- The assistant panel has a new look and shows what it is doing, searching, writing or working, right where it happens.
- Account, My data and Passwords have a new look. Showing a saved password still needs Touch ID or your Mac password every time.
- Settings, History, Bookmarks, Downloads and Insights have a new look, and Settings has an Appearance section with light and dark themes and Reduce motion.
- The new tab is now a dashboard with an assistant composer, your day at a glance and quick links.
- Pages are read aloud in the language they are written in, using the best voice your Mac has for it. A page in French no longer gets spelled out letter by letter.
- Settings now has a Voice section with the same six English voices on every Mac, half of them male and half female, each with a Preview button. A voice your Mac does not have is marked, with the steps to add it in System Settings.
- The assistant now opens as a panel beside the page rather than taking over a tab. It runs a model on this Mac, and its first screen lets you pick the model's size before anything downloads. Claude and ChatGPT with your own key come later.
- Ask the assistant to summarise your tabs and you get one card per page, with a link to each. Ask for action items and you get a checklist you can tick and copy.
- Push to talk shows a card with what it has heard so far, and Escape throws it away without sending it.
- Reading a page aloud shows a player at the foot of the page with pause, five speeds and stop.
- Settings is now a list of sections with one panel at a time, and you can change your crash report choice after the first time you answer it.
- An optional account. Sign in with Google or with a code emailed to you, and Tomato tells you exactly what an account stores before you make one. Everything in Tomato still works without one.
- A profile with your display name and picture, and Sign out everywhere for a Mac you no longer have.
- My data: every category Tomato keeps, where it keeps it, and a way to export all of it as one file or delete any of it.
- Your search engine, homepage and bookmarks now stay the same on every Mac you sign in on, with a sync status in Settings that says what is happening and what to do about it.
- Insights: where your browsing time went, counted only on this Mac, with the counting rule written on the page.
- Anonymous usage counts you can turn on, see and turn off again, sending no addresses, no searches and nothing tied to your account.
- Saved passwords and addresses. Tomato offers to save a password, keeps it in your Mac's Keychain, and fills it only when you click the field and only on the exact site you saved it for.
- An assistant you can turn on, running a model on this Mac. It answers questions about using Tomato from the guide that ships with it, and questions about the page you are looking at, naming the tab each answer came from.
- The assistant can search for you, and asks before acting on a site you are signed in to. Anything that cannot be undone needs a separate tick.
- Hold Option and Space to dictate or to give the assistant a command, and have any page read aloud. Both work with no internet and send nothing anywhere.
- The product page has a new look: a moving MacBook scene, a features grid and a new download button.
- The product page moves more smoothly and reads more clearly.
- Tomato's screens and tab strip move more smoothly and read more clearly.
- The website has a download page that lists every beta, for Apple silicon and Intel, with each one's date, size and checksum, above the install steps. The old install guide address sends you there.
- The installer window shows a large arrow from Tomato to the Applications folder and says in plain words what to do.

### Fixed

- Asking the assistant to summarise two tabs no longer stops the model, and if the model ever stops, the answer says so instead of waiting for ever.
- After a relaunch, each tab you get back shows its own page, title and icon, rather than the new tab page under an old title.
- A tab's loading spinner shows only while that tab is loading.

---

## [0.1.0] - 2026-09-29

### Added

- Tomato runs as a native Mac browser on Apple silicon and Intel, built on Chromium through CEF, with the sandbox and site isolation on.
- First launch asks two questions, a search engine and a homepage, before any page loads or any request leaves your Mac.
- Windows and tabs: open, close, reorder, drag between windows, drag out to make a new window, and reopen ones you closed. Tabs sit along the top or down the side, your choice.
- One field for addresses and searches, with a padlock and a plain explanation of whether the connection is private.
- Suggestions from your own bookmarks and history, on the Down arrow. Nothing you type is ever sent to a search engine.
- Back, forward, reload, home, find on the page, per site zoom with a default size for everything else, print, and Chromium's developer tools.
- History you can search, delete and export, kept for as long as you choose.
- Bookmarks with a bar, folders, a manager with undo, and export in the format other browsers read.
- Downloads with progress, a warning before keeping the kinds of file that can run programs, and macOS's own check on everything that arrives.
- Incognito windows that write no history. In this beta they still share cookies and site storage with normal windows; a separate private profile comes in the next beta.
- Your tabs come back after a crash.
- A warning before a page known for stealing passwords, checked against a list on your Mac. No address ever leaves it.
- Crash reports that only go anywhere if you say yes, and carry no pages, addresses or anything you typed.
- Settings for the search engine, homepage, page size, tab layout, per site permissions, warnings, crash reports and making Tomato your default browser.
- Tomato updates itself. It looks for a new version once a day, and from About or the Tomato menu whenever you ask. You choose whether to install now or the next time you open it, and an update that is not signed by us is refused.
- A message on the first launch from anywhere but your Applications folder, because updates cannot install from a disk image or the Downloads folder.
- The Intel build points you at the Apple silicon download when it finds itself running on an Apple silicon Mac.
- Copies of your data before anything changes it, so going back to an older Tomato keeps your bookmarks, history and settings.

### Fixed

- About is reachable again. The Settings page would not scroll far enough to show it, which hid the version numbers, the security notice and Check for updates.
