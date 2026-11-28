import {app} from '@azure/functions';
import {ManagedIdentityCredential} from '@azure/identity';
import {loadConfig} from '../config.mjs';
import {createGatewayVerifier} from '../gateway-auth.mjs';
import {createDataverseStore} from '../dataverse-store.mjs';
import {createHandler} from '../handler.mjs';

app.setup({enableHttpStream: true});

let cached;
async function dispatch(request) {
  try {
    // Read the release flag for every request, including warm instances.
    if (process.env.ZERO_INTAKE_ENABLED !== 'true') {
      cached = undefined;
      return createHandler({config: null})(request);
    }
    const config = loadConfig(); // Revalidate every gate even on warm instances.
    const signature = JSON.stringify({...config, allowedOrigins: [...config.allowedOrigins]});
    if (cached?.signature !== signature) {
      const credential = config.managedIdentityClientId ? new ManagedIdentityCredential(config.managedIdentityClientId) : new ManagedIdentityCredential();
      const handler = createHandler({config, verifyGateway: createGatewayVerifier(config.gateway), persist: createDataverseStore(config.dataverse, {credential})});
      cached = {signature, handler};
    }
    return await cached.handler(request);
  } catch {
    return {status: 503, headers: {'Cache-Control': 'no-store', 'Content-Type': 'application/json'}, jsonBody: {error: 'Online submission is unavailable'}};
  }
}

// Host-level "anonymous" means that no Function key is used in a public browser.
// Every POST is authenticated in code as the dedicated API Management identity.
app.http('zero-submission-intake', {methods: ['POST', 'OPTIONS'], authLevel: 'anonymous', route: 'zero/submissions', handler: dispatch});
