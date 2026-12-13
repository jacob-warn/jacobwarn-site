// One-off helper: run on your own computer to get the Gmail refresh token for the email robot.
//
//   node tools/change-requests/get-gmail-token.mjs YOUR_CLIENT_ID YOUR_CLIENT_SECRET
//
// It opens a sign-in link; sign in as the account that receives hello@jacobwarn.com and allow
// access. The refresh token is printed here - paste it straight into the GITHUB secret
// GMAIL_REFRESH_TOKEN and nowhere else. The OAuth client must be a 'Desktop app' client.
import { createServer } from 'node:http';

const [clientId, clientSecret] = process.argv.slice(2);
if (!clientId || !clientSecret) {
  console.log('Usage: node tools/change-requests/get-gmail-token.mjs CLIENT_ID CLIENT_SECRET');
  process.exit(1);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const code = url.searchParams.get('code');
  if (!code) { res.end('No code in that link.'); return; }
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const tokens = await (await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirect, grant_type: 'authorization_code' }),
  })).json();
  res.end(tokens.refresh_token ? 'All done - you can close this tab and go back to the terminal.' : 'That did not work - see the terminal.');
  console.log(tokens.refresh_token
    ? `\nRefresh token (put this in the GMAIL_REFRESH_TOKEN secret):\n\n${tokens.refresh_token}\n`
    : `\nNo refresh token came back: ${JSON.stringify(tokens)}\n`);
  server.close();
});

server.listen(0, '127.0.0.1', () => {
  const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  auth.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `http://127.0.0.1:${server.address().port}`,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/gmail.modify',
    access_type: 'offline',
    prompt: 'consent',
  });
  console.log(`Open this link in your browser and sign in as the account that gets hello@ mail:\n\n${auth}\n`);
});
