#!/bin/bash
# Patches @expo/ngrok to work with system ngrok v3
# Run after npm install if tunnel mode breaks

set -e
cd "$(dirname "$0")/.."

NGROK_BIN="node_modules/@expo/ngrok-bin-darwin-arm64/ngrok"
NGROK_INDEX="node_modules/@expo/ngrok/index.js"
NGROK_PROCESS="node_modules/@expo/ngrok/src/process.js"

echo "Patching @expo/ngrok for v3 compatibility..."

# 1. Symlink system ngrok v3
if [ -f "$NGROK_BIN" ] && [ ! -L "$NGROK_BIN" ]; then
  mv "$NGROK_BIN" "${NGROK_BIN}.v2.bak"
fi
ln -sf /opt/homebrew/bin/ngrok "$NGROK_BIN"
echo "✓ Symlinked system ngrok v3"

# 2. Patch index.js
cat >"$NGROK_INDEX" <<'EOF'
const { NgrokClient, NgrokClientError } = require("./src/client");
const {
  getProcess,
  getActiveProcess,
  killProcess,
  setAuthtoken,
  getVersion,
} = require("./src/process");
const { defaults, validate, isRetriable } = require("./src/utils");

let processUrl = null;
let ngrokClient = null;

async function connect(opts) {
  opts = defaults(opts);
  validate(opts);
  // Skip setAuthtoken for v3 — it uses its own config

  processUrl = await getProcess(opts);
  ngrokClient = new NgrokClient(processUrl);
  return connectRetry(opts);
}

async function connectRetry(opts, retryCount = 0) {
  // Always generate a unique name per attempt to avoid "already exists"
  opts.name = 'expo-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  // Strip/convert fields for ngrok v3 API compatibility
  const tunnelOpts = { ...opts };
  // Remove v2 hostname/subdomain — v3 free tier can't use custom domains
  delete tunnelOpts.hostname;
  delete tunnelOpts.subdomain;
  delete tunnelOpts.domain;
  delete tunnelOpts.authtoken;
  delete tunnelOpts.configPath;
  delete tunnelOpts.port;
  delete tunnelOpts.host;
  delete tunnelOpts.httpauth;
  delete tunnelOpts.region;
  delete tunnelOpts.onLogEvent;
  delete tunnelOpts.onStatusChange;
  try {
    const response = await ngrokClient.startTunnel(tunnelOpts);
    return response.public_url;
  } catch (err) {
    // ngrok v3: if tunnel already exists, fetch its URL instead of failing
    const errStr = String(err.message || '') + String(err.body?.msg || '') + String(err.body || '');
    if (errStr.includes('already exists')) {
      try {
        const detail = await ngrokClient.tunnelDetail(tunnelOpts.name);
        return detail.public_url;
      } catch (_) {}
    }
    if (!isRetriable(err) || retryCount >= 100) {
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
    return connectRetry(opts, ++retryCount);
  }
}

async function disconnect(publicUrl) {
  if (!ngrokClient) return;
  const tunnels = (await ngrokClient.listTunnels()).tunnels;
  if (!publicUrl) {
    const disconnectAll = tunnels.map((tunnel) =>
      disconnect(tunnel.public_url)
    );
    return Promise.all(disconnectAll);
  }
  const tunnelDetails = tunnels.find(
    (tunnel) => tunnel.public_url === publicUrl
  );
  if (!tunnelDetails) {
    throw new Error(`there is no tunnel with url: ${publicUrl}`);
  }
  return ngrokClient.stopTunnel(tunnelDetails.name);
}

async function kill() {
  if (!ngrokClient) return;
  await killProcess();
  ngrokClient = null;
}

function getUrl() {
  return processUrl;
}

function getApi() {
  return ngrokClient;
}

module.exports = {
  connect,
  disconnect,
  authtoken: setAuthtoken,
  kill,
  getUrl,
  getApi,
  getVersion,
  getActiveProcess,
  NgrokClientError
};
EOF
echo "✓ Patched index.js"

# 3. Patch process.js — comment out --config flag
sed -i.bak 's|if (opts.configPath) start.push("--config=" + opts.configPath);|// if (opts.configPath) start.push("--config=" + opts.configPath);|' "$NGROK_PROCESS"
rm -f "${NGROK_PROCESS}.bak"
echo "✓ Patched process.js"

echo "Done! Run 'npx expo start --tunnel' to use tunnel mode."
