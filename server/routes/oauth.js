// "Continue with Google / GitHub / X" — OAuth authorization-code flow, no extra libraries.
// Flow: /api/auth/:provider → provider consent screen → /api/auth/:provider/callback
//       → find or create the user by verified email → back to the client with our JWT.
const router = require('express').Router();
const crypto = require('crypto');
const db = require('../db');
const { signToken } = require('../middleware/requireAuth');

const PROVIDERS = {
  google: {
    label: 'Google',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    params: { prompt: 'select_account' },
    async profile(headers) {
      const p = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers }).then((r) => r.json());
      return p.email_verified && { email: p.email, name: p.name };
    },
  },
  github: {
    label: 'GitHub',
    authorizeUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    scope: 'read:user user:email',
    params: { prompt: 'select_account' },
    async profile(headers) {
      const [user, emails] = await Promise.all(
        ['user', 'user/emails'].map((path) => fetch(`https://api.github.com/${path}`, { headers }).then((r) => r.json()))
      );
      const email = Array.isArray(emails) && emails.find((e) => e.primary && e.verified)?.email;
      return email && { email, name: user.name || user.login };
    },
  },
  x: {
    label: 'X',
    authorizeUrl: 'https://x.com/i/oauth2/authorize',
    tokenUrl: 'https://api.x.com/2/oauth2/token',
    scope: 'tweet.read users.read users.email',
    pkce: true, // X requires PKCE
    basicAuth: true, // and wants the client secret in a Basic auth header, not the body
    async profile(headers) {
      const { data } = await fetch('https://api.x.com/2/users/me?user.fields=confirmed_email', { headers }).then((r) => r.json());
      return data?.confirmed_email && { email: data.confirmed_email, name: data.name || data.username };
    },
  },
};

const clientId = (name) => process.env[`${name.toUpperCase()}_CLIENT_ID`];
const clientSecret = (name) => process.env[`${name.toUpperCase()}_CLIENT_SECRET`];
const clientUrl = () => process.env.CLIENT_URL?.split(',')[0] || 'http://localhost:3000';
const callbackUrl = (name) => `${process.env.API_URL || `http://localhost:${process.env.PORT || 5001}`}/api/auth/${name}/callback`;

// The client lands on /auth/callback; the token stays in the URL fragment, which never reaches any server or log.
const finish = (res, params) => res.redirect(`${clientUrl()}/auth/callback#${new URLSearchParams(params)}`);

// GET /api/auth/:provider — start sign-in
router.get('/:provider', (req, res) => {
  const name = req.params.provider;
  const provider = PROVIDERS[name];
  if (!provider) return res.status(404).json({ error: 'Unknown sign-in provider' });
  // The buttons always show, so a provider without keys (e.g. local dev) explains itself instead of failing.
  if (!clientId(name) || !clientSecret(name)) return finish(res, { error: 'This sign-in option isn’t set up yet. Use email instead.' });

  // Random state stops other sites from completing a login in your browser. PKCE adds a secret "verifier"
  // only we know, so a stolen authorization code is useless on its own.
  const state = crypto.randomBytes(16).toString('hex');
  const verifier = provider.pkce ? crypto.randomBytes(32).toString('base64url') : '';
  // One short-lived cookie carries state, the "remember me" choice and the PKCE verifier through the round trip.
  res.cookie('oauth_state', `${state}.${req.query.remember === '1' ? 1 : 0}.${verifier}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 10 * 60 * 1000,
    path: '/api/auth',
  });
  const params = new URLSearchParams({
    client_id: clientId(name),
    redirect_uri: callbackUrl(name),
    response_type: 'code',
    scope: provider.scope,
    state,
    ...provider.params,
    ...(verifier && {
      code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
    }),
  });
  res.redirect(`${provider.authorizeUrl}?${params}`);
});

// GET /api/auth/:provider/callback — provider sends the user back here
router.get('/:provider/callback', async (req, res) => {
  const name = req.params.provider;
  const provider = PROVIDERS[name];
  const [savedState, remember, verifier] = req.headers.cookie?.match(/(?:^|;\s*)oauth_state=([^;]+)/)?.[1].split('.') || [];
  res.clearCookie('oauth_state', { path: '/api/auth' });

  if (!provider || !req.query.code) return finish(res, { error: 'Sign-in was cancelled.' });
  if (!savedState || savedState !== req.query.state) return finish(res, { error: 'Sign-in expired. Please try again.' });

  try {
    const credentials = Buffer.from(`${clientId(name)}:${clientSecret(name)}`).toString('base64');
    const tokens = await fetch(provider.tokenUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(provider.basicAuth && { Authorization: `Basic ${credentials}` }),
      },
      body: new URLSearchParams({
        client_id: clientId(name),
        ...(!provider.basicAuth && { client_secret: clientSecret(name) }),
        ...(verifier && { code_verifier: verifier }),
        code: req.query.code,
        redirect_uri: callbackUrl(name),
        grant_type: 'authorization_code',
      }),
    }).then((r) => r.json());
    if (!tokens.access_token) throw new Error(tokens.error_description || tokens.error || 'No access token');

    const profile = await provider.profile({ Authorization: `Bearer ${tokens.access_token}`, 'User-Agent': 'IntervYou' });
    if (!profile) return finish(res, { error: `Your ${provider.label} account didn’t share a verified email address, which IntervYou needs to sign you in.` });

    // Same email = same account, whether it signed up with a password, Google, GitHub or X.
    const email = profile.email.toLowerCase();
    let { rows } = await db.query('SELECT id FROM users WHERE LOWER(email) = $1', [email]);
    if (!rows[0]) {
      ({ rows } = await db.query('INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id', [
        (profile.name || email.split('@')[0]).slice(0, 120),
        email,
      ]));
    }
    finish(res, { token: signToken(rows[0].id, remember === '1') });
  } catch (err) {
    console.error(`${name} sign-in failed:`, err.message);
    finish(res, { error: 'Sign-in failed. Please try again.' });
  }
});

module.exports = router;
