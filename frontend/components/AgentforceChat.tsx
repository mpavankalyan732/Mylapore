'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    embeddedservice_bootstrap?: {
      settings: { language: string };
      init: (orgId: string, deploymentName: string, siteUrl: string, options: { scrt2URL: string }) => void;
    };
    initEmbeddedMessaging?: () => void;
  }
}

/**
 * Loads the Salesforce Enhanced Chat (Embedded Messaging v2) deployment on the public site.
 *
 * Salesforce's own chat button and window are used as they are: there is no custom launcher. Their colours, header, font,
 * logo and size are the deployment's Branding in Salesforce Setup (Embedded Service Deployments > Mylapore_Web_Chat).
 */
const SITE = 'https://orgfarm-3181b9f7b4-dev-ed.develop.my.site.com/ESWMylaporeWebC1794571797516';
const BOOTSTRAP_SRC = `${SITE}/assets/js/bootstrap.min.js`;
const ORG_ID = '00Dfj00000mbzot';
const DEPLOYMENT = 'Mylapore_Web_Chat';
const SCRT2 = 'https://orgfarm-3181b9f7b4-dev-ed.develop.my.salesforce-scrt.com';

/** init() must run exactly once per page, whether the script is still loading, already on the page, or this component remounts. */
let initialised = false;
function initOnce() {
  if (initialised) return;
  try {
    const bootstrap = window.embeddedservice_bootstrap;
    if (!bootstrap) throw new Error('Salesforce Embedded Messaging did not load.');
    bootstrap.settings.language = 'en_US';
    bootstrap.init(ORG_ID, DEPLOYMENT, SITE, { scrt2URL: SCRT2 });
    initialised = true;
  } catch (error) {
    console.error('Error loading Embedded Messaging:', error);
  }
}

export default function AgentforceChat() {
  useEffect(() => {
    window.initEmbeddedMessaging = initOnce;

    if (window.embeddedservice_bootstrap) {
      initOnce(); // script already loaded (remount or fast navigation)
      return;
    }
    // The first load can take a minute on a cold start, and the tag may already be on the page: wait for its load event
    // instead of giving up, which used to leave the chat uninitialised.
    let script = document.querySelector<HTMLScriptElement>(`script[src="${BOOTSTRAP_SRC}"]`);
    const onError = () => console.error('Unable to load Salesforce Embedded Messaging bootstrap.');
    if (!script) {
      script = document.createElement('script');
      script.src = BOOTSTRAP_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener('load', initOnce);
    script.addEventListener('error', onError);
    return () => {
      script?.removeEventListener('load', initOnce);
      script?.removeEventListener('error', onError);
    };
  }, []);

  return null;
}
