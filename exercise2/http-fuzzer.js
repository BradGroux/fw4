const { FuzzedDataProvider } = require('@jazzer.js/core');
const http = require('http');

function fuzz(data) {
  const provider = new FuzzedDataProvider(data);

  const method = provider.pickValue(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD']);
  const path = '/' + provider.consumeString(32).replace(/[^a-zA-Z0-9/_-]/g, '');
  const body = provider.consumeRemainingAsString();

  const req = new http.ClientRequest({
    host: '127.0.0.1',
    port: 1,
    method,
    path,
    headers: {
      'content-type': 'application/json',
      'content-length': Buffer.byteLength(body),
    },
  });

  req.on('error', () => {
    // Network failures are expected; the goal is to fuzz request construction.
  });

  try {
    req.write(body);
    req.end();
  } catch (e) {
    // Ignore thrown errors; Jazzer is looking for crashes/hangs.
  }
}

module.exports = { fuzz };
