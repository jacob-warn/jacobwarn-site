# The email robot

Email a change to hello@jacobwarn.com and a robot makes it, sends back a preview link, and puts
it live when you reply 'Publish'. A trial run for Circular Design's charity clients.

## What happens

1. You email hello@jacobwarn.com from an allowed address: 'Please add Gaza Food Project to the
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
'Website robot/Needs Jacob', with a polite reply saying so.

## Safety rails

- Only addresses in `ALLOWED_SENDERS`, and only if the email passes DMARC, SPF or DKIM for the
  sender's own domain. Mail from anyone else is left unread and untouched.
- Claude can only read the repository, edit `src/` and `public/`, and run the build. No web
  access, no other commands. Changes anywhere else are thrown away.
- Nothing goes live without a 'Publish' reply from an allowed sender, after a preview.
- Claude's spend is capped per email (`CLAUDE_BUDGET_USD`, default $2), and each run handles at
  most five threads.
- The repository is public, so the logs never contain email addresses or what emails say. The
  pull request itself (title, summary and the change) is public, as all of this site's are.

## Setting it up (about 30 minutes, once)

### 1. Decide which mailbox gets hello@ mail

The robot reads whichever Google Workspace account receives hello@ mail, but only touches
messages sent to hello@ by allowed senders.

- If hello@ is an alias of your own account, the robot reads your mailbox (filtered as above)
  and replies as hello@. Check that hello@ is in Gmail's Settings > Accounts > 'Send mail as'.
- If you'd rather keep it out of your own mailbox, make hello@ its own Workspace user.
- A Google Group won't work: the Gmail API can't read groups.

### 2. Let the robot into Gmail

In [Google Cloud console](https://console.cloud.google.com/), signed in as a Workspace admin:

1. Create a project, e.g. 'jacobwarn-site robot'.
2. APIs & Services > Library > enable the **Gmail API**.
3. OAuth consent screen: choose **Internal** (so the sign-in doesn't expire after seven days).
4. Credentials > Create credentials > OAuth client ID > **Desktop app**. Note the client ID and secret.
5. On your own computer, in this repository, run:

   ```bash
   node tools/change-requests/get-gmail-token.mjs CLIENT_ID CLIENT_SECRET
   ```

   Open the link, sign in as the account from step 1, allow access. It prints a refresh token.

### 3. Get an Anthropic API key

At [console.anthropic.com](https://console.anthropic.com/), create a key just for this, and set a
monthly spend limit on the workspace (£10 is plenty for a trial).

### 4. Give GitHub the secrets

Repository > Settings > Secrets and variables > Actions.

Secrets:

| Name | What |
| --- | --- |
| `ANTHROPIC_API_KEY` | from step 3 |
| `GMAIL_CLIENT_ID` | from step 2 |
| `GMAIL_CLIENT_SECRET` | from step 2 |
| `GMAIL_REFRESH_TOKEN` | from step 2 |
| `ALLOWED_SENDERS` | addresses allowed to ask for changes, separated by commas |

Variables:

| Name | What |
| --- | --- |
| `EMAIL_CHANGES` | `on` to switch the robot on; anything else switches it off |
| `INBOX_ADDRESS` | optional, defaults to `hello@jacobwarn.com` |
| `CLAUDE_MODEL` | optional, defaults to `claude-sonnet-5-5` |

Also check Settings > Actions > General > 'Allow GitHub Actions to create and approve pull
requests' is ticked (the Substack workflow already needs it).

### 5. Try it

Email hello@jacobwarn.com from an allowed address with a small, harmless change. Run the
workflow by hand from the Actions tab if you don't want to wait ten minutes.

## Things to know

- Attachments aren't handled yet. Claude will ask for the words, or pass a photo to Jacob.
- The 'Protect main' ruleset needs pull requests, which this uses. If GitHub refuses the merge,
  the robot says so by email and labels the thread for Jacob.
- The workflow runs every ten minutes, but GitHub sometimes runs it late, so allow 10-20 minutes
  for a reply, plus a couple of minutes for Cloudflare's preview.

## For Circular Design clients, later

What would change if this becomes a service:

- **One robot, many sites.** A small config per client (repository, inbox, allowed senders)
  instead of one workflow per repository.
- **Instant, not every ten minutes.** Cloudflare Email Routing on a subdomain (e.g.
  `changes@clientname.circulardesign.org.uk`) can hand each email to a Worker the moment it
  arrives, which starts the job. That also saves the Actions minutes all that checking would use on private repositories.
- **Private repositories** for clients, so their requests and drafts aren't public.
- **A human in the loop for anything big** - design changes or new pages go to Circular Design
  first, with only content edits going straight to the client.
- **A care-plan log**: each request's time and cost noted against the client's monthly allowance.
