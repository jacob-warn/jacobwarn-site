# The email robot

Email a change to support@circulardesign.io and a robot makes it, sends back a preview link, and
puts it live when you reply 'Publish'. Every request is logged in Asana. A trial run, on
jacobwarn.com, for Circular Design's charity clients.

## What happens

1. You email support@circulardesign.io from an allowed address: 'Please add Gaza Food Project to the
   list on my About page'.
2. Every ten minutes, the 'Email change requests' workflow checks the inbox. It ignores anyone
   not on the allowed list, and anything that fails Gmail's sender checks (so nobody can pretend
   to be you).
3. Claude reads the email and the whole thread, then either:
   - asks a question by email if it's unclear or needs facts it doesn't have, or
   - makes the change, only in `src/` or `public/`.
4. The script runs `npm test` (build and link check), opens a pull request on a
   `change/<thread>` branch, waits for Cloudflare's preview, and emails you the link.
5. You reply:
   - **'Publish'** (or 'Approved', 'Go live', 'Yes, publish it') - it squash-merges, waits for
     the live build, and emails to say it's live.
   - **Anything else** - treated as more changes, on the same pull request, with a new preview.
   - **'Cancel'** - the pull request is closed. Nothing goes live.

Emails it handles get the Gmail label 'Website robot/Done'. Anything it won't or can't do gets
'Website robot/Needs a human', with a polite reply saying so.

## The Asana log

Every request becomes a task in the Asana project
[Website change requests](https://app.asana.com/1/1205994337378048/project/1221442361821069)
(Circular Design team, board view). The task holds the first email; each later email, each robot
reply and each step (pull request, preview link, merge) is added as a comment. The task moves
along the board as it goes:

New > Question asked > Preview sent > Live (or Cancelled, or Needs a human)

Live and Cancelled tasks are marked complete. Asana is only a record: if it's down, the robot
carries on and notes it in the workflow log. The Asana project is private, so unlike the public
logs it holds the full emails, names and addresses.

## Safety rails

- Only addresses in `ALLOWED_SENDERS`, and only if the email passes DMARC, SPF or DKIM for the
  sender's own domain. Mail from anyone else is left unread and untouched.
- Claude can only read the repository, edit `src/` and `public/`, and run the build. No web
  access, no other commands. Changes anywhere else are thrown away.
- Nothing goes live without a 'Publish' reply from an allowed sender, after a preview.
- Each email gets a capped amount of Claude's time (`CLAUDE_BUDGET_USD`, default $2 worth), and
  each run handles at most five threads.
- The repository is public, so the logs never contain email addresses or what emails say. The
  pull request itself (title, summary and the change) is public, as all of this site's are.

## What it costs

Nothing extra. It runs on things you already have:

- **GitHub Actions** - free for public repositories like this one.
- **Claude** - your existing Claude subscription (step 3).
- **Gmail** - the Gmail API is free. The 'Google Cloud project' in step 2 is only where Google
  keeps the robot's sign-in details; nothing is billed.
- **Cloudflare** previews and **Asana** - already part of the set-up.

### Tracking what each request costs

Every time Claude works on a request, the Asana card gets a comment like
'Claude run: $0.42 (API-equivalent), 14 turns, 2.3 min', and the top of the card keeps a running
total: 'Claude cost so far: $0.84 over 2 runs'. A request with a question or a round of changes
has more than one run.

On a subscription you don't pay these amounts directly - they're what the same work would cost
at Anthropic's pay-as-you-go API prices. That makes them the right number for pricing client work,
which would normally run on an API key.

For clients, the other costs to allow for:

- **GitHub Actions** - free on public repositories. Client sites would be private, where the
  ten-minute inbox check uses Actions minutes even when there's no email (roughly 4,000 short runs
  a month per site, more than GitHub's free allowance). The fix is to start the robot only when an
  email arrives (see 'For Circular Design clients, later').
- **People's time** - checking the 'Needs a human' column, and the odd request the robot hands over.

## Setting it up (about 30 minutes, once)

### 1. The mailbox

The robot reads support@circulardesign.io, which should be its own user in Circular Design's
Google Workspace (a Google Group won't work: the Gmail API can't read groups). It only touches
messages from allowed senders, so the inbox can still be used by people too.

### 2. Let the robot into Gmail

In [Google Cloud console](https://console.cloud.google.com/), signed in as a Circular Design
Workspace admin:

1. Create a project, e.g. 'jacobwarn-site robot'.
2. APIs & Services > Library > enable the **Gmail API**.
3. OAuth consent screen: choose **Internal** (so the sign-in doesn't expire after seven days).
4. Credentials > Create credentials > OAuth client ID > **Desktop app**. Note the client ID and secret.
5. On your own computer, in this repository, run:

   ```bash
   node tools/change-requests/get-gmail-token.mjs CLIENT_ID CLIENT_SECRET
   ```

   Open the link, sign in as support@circulardesign.io, allow access. It prints a refresh token.

### 3. Let the robot use your Claude subscription

The robot runs on your existing Claude plan, so there's nothing new to pay for. On your own
computer, with Claude Code installed and signed in to your Claude account, run:

```bash
claude setup-token
```

It prints a long-lived token. That goes in the GitHub secret `CLAUDE_CODE_OAUTH_TOKEN`.
Its use counts towards your plan's normal limits, like any other Claude Code session.

(If this becomes a service for clients, a pay-as-you-go API key from console.anthropic.com is
the more usual route: set `ANTHROPIC_API_KEY` instead, and leave the other one empty.)

### 4. Get an Asana token

In Asana: your profile picture > Settings > Apps > Developer apps (or 'Manage developer apps') >
Create new token. Call it 'Website robot'. It acts as you, so the robot's comments appear under
your name. (Later, a separate Asana user for the robot would make that clearer.)

### 5. Give GitHub the secrets

Repository > Settings > Secrets and variables > Actions.

Secrets:

| Name | What |
| --- | --- |
| `CLAUDE_CODE_OAUTH_TOKEN` | from step 3 |
| `GMAIL_CLIENT_ID` | from step 2 |
| `GMAIL_CLIENT_SECRET` | from step 2 |
| `GMAIL_REFRESH_TOKEN` | from step 2 |
| `ASANA_TOKEN` | from step 4 |
| `ALLOWED_SENDERS` | addresses allowed to ask for changes, separated by commas |

Variables:

| Name | What |
| --- | --- |
| `EMAIL_CHANGES` | `on` to switch the robot on; anything else switches it off |
| `INBOX_ADDRESS` | optional, defaults to `support@circulardesign.io` |
| `ASANA_PROJECT_ID` | optional, defaults to the 'Website change requests' project |
| `CLAUDE_MODEL` | optional, defaults to `claude-sonnet-5-5` |

Also check Settings > Actions > General > 'Allow GitHub Actions to create and approve pull
requests' is ticked (the Substack workflow already needs it).

### 6. Try it

Email support@circulardesign.io from an allowed address with a small, harmless change. Run the
workflow by hand from the Actions tab if you don't want to wait ten minutes.

## Things to know

- Attachments aren't handled yet. Claude will ask for the words, or pass a photo to Jacob.
- The 'Protect main' ruleset needs pull requests, which this uses. If GitHub refuses the merge,
  the robot says so by email and labels the thread for Jacob.
- The workflow runs every ten minutes, but GitHub sometimes runs it late, so allow 10-20 minutes
  for a reply, plus a couple of minutes for Cloudflare's preview.

## When it goes wrong

The Asana card says what happened, and the workflow log (Actions > Email change requests) gives
a short version without any email contents.

- **'... contains a line break'** - shouldn't happen any more (the robot now strips line breaks
  from the token), but it means the token was pasted across two lines.
- **'Claude didn't run properly: ... Not logged in'** - the Claude token is missing, mistyped or
  out of date. Run `claude setup-token` again and paste the new token into the
  `CLAUDE_CODE_OAUTH_TOKEN` secret (pencil icon).
- **'... usage limit' or 'rate limit'** - your Claude plan's limit was hit. Try again later.
- **Gmail sign-in failed** - the refresh token has been revoked or expired. Redo step 3.5.

After fixing, just send the request again.

## For Circular Design clients, later

What would change if this becomes a service:

- **One robot, many sites.** One support inbox and one Asana board for everyone, with a small
  config per client (repository, site address, allowed senders) instead of one workflow per
  repository. Task names already start with the site, e.g. '[jacobwarn.com] New photo'.
- **Instant, not every ten minutes.** Cloudflare Email Routing on a subdomain (e.g.
  `changes@clientname.circulardesign.org.uk`) can hand each email to a Worker the moment it
  arrives, which starts the job. That also saves the Actions minutes all that checking would use on private repositories.
- **Private repositories** for clients, so their requests and drafts aren't public.
- **A human in the loop for anything big** - design changes or new pages go to Circular Design
  first, with only content edits going straight to the client.
- **A care-plan log**: each request's time and cost noted against the client's monthly allowance.
