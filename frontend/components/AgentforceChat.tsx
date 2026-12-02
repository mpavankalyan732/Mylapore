'use client';

import { useCallback, useEffect, useState } from 'react';
import styles from './AgentforceChat.module.css';

/**
 * Salesforce Enhanced Chat (Embedded Messaging v2) on the public site, with a launcher that matches the site.
 *
 * The chat window and Salesforce's own button live inside Salesforce's iframe and cannot be styled from here. Supported levers used:
 *  - embeddedservice_bootstrap.settings.hideChatButtonOnLoad = true, so Salesforce's default grey button is not shown;
 *  - embeddedservice_bootstrap.utilAPI.launchChat() to open the chat from OUR button;
 *  - the window events, to show our button again after the chat is minimised or closed.
 * Window colours, header, fonts and the logo are the deployment's Branding in Salesforce Setup.
 */
type Bootstrap = {
  settings: { language: string; hideChatButtonOnLoad?: boolean };
  init: (orgId: string, deploymentName: string, siteUrl: string, options: { scrt2URL: string }) => void;
  utilAPI?: { launchChat?: () => void };
};
declare global {
  interface Window {
    embeddedservice_bootstrap?: Bootstrap;
    initEmbeddedMessaging?: () => void;
  }
}

const SITE = 'https://orgfarm-3181b9f7b4-dev-ed.develop.my.site.com/ESWMylaporeWebC1794571797516';
const BOOTSTRAP_SRC = `${SITE}/assets/js/bootstrap.min.js`;
const ORG_ID = '00Dfj00000mbzot';
const DEPLOYMENT = 'Mylapore_Web_Chat';
const SCRT2 = 'https://orgfarm-3181b9f7b4-dev-ed.develop.my.salesforce-scrt.com';

// Events from the Embedded Messaging bootstrap. Each name that actually fires is logged once so the list can be checked in the console.
const EVENT_READY = 'onEmbeddedMessagingReady';
const EVENTS_CHAT_HIDDEN = ['onEmbeddedMessagingWindowMinimized', 'onEmbeddedMessagingWindowClosed', 'onEmbeddedMessagingConversationClosed'];
const EVENTS_CHAT_SHOWN = ['onEmbeddedMessagingWindowMaximized', 'onEmbeddedMessagingButtonClicked'];

/** init() must run once per page, whichever happens first: the script loads, or this component remounts. */
let initialised = false;
/** Remembered across remounts: the ready event fires only once per page. */
let readySeen = false;
function initOnce(): boolean {
  if (initialised) return true;
  const b = window.embeddedservice_bootstrap;
  if (!b) return false;
  try {
    b.settings.language = 'en_US';
    b.settings.hideChatButtonOnLoad = true; // must be set before init
    b.init(ORG_ID, DEPLOYMENT, SITE, { scrt2URL: SCRT2 });
    initialised = true;
  } catch (error) {
    console.error('Error loading Embedded Messaging:', error);
  }
  return initialised;
}

function Mark() {
  // A leaf on a speech bubble: chat + vegetarian food. Decorative; the button has its own label.
  return (
    <svg className={styles.mark} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" />
      <path d="M9 12.5c0-3 2.2-5 6-5 0 3.6-2 5.5-5 5.5" />
      <path d="M9 12.5c1.2-1.4 2.4-2.4 4-3" />
    </svg>
  );
}

export default function AgentforceChat() {
  const [ready, setReady] = useState(readySeen);
  const [failed, setFailed] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const seen = new Set<string>();
    const note = (name: string) => {
      if (!seen.has(name)) {
        seen.add(name);
        console.info(`[chat] ${name}`);
      }
    };
    const handlers: [string, () => void][] = [
      [EVENT_READY, () => { note(EVENT_READY); readySeen = true; setReady(true); }],
      ...EVENTS_CHAT_HIDDEN.map((n): [string, () => void] => [n, () => { note(n); setChatOpen(false); }]),
      ...EVENTS_CHAT_SHOWN.map((n): [string, () => void] => [n, () => { note(n); setChatOpen(true); }]),
    ];
    handlers.forEach(([n, h]) => window.addEventListener(n, h));

    window.initEmbeddedMessaging = () => { initOnce(); };

    // The first load can take a minute on a cold start, and the tag may already be on the page (remount, fast navigation).
    let script = document.querySelector<HTMLScriptElement>(`script[src="${BOOTSTRAP_SRC}"]`);
    const onLoad = () => { initOnce(); };
    const onError = () => { console.error('Unable to load Salesforce Embedded Messaging bootstrap.'); setFailed(true); };
    if (window.embeddedservice_bootstrap) {
      initOnce(); // already loaded (remount or fast navigation); `ready` was restored from readySeen
    } else if (script) {
      script.addEventListener('load', onLoad);
      script.addEventListener('error', onError);
    } else {
      script = document.createElement('script');
      script.src = BOOTSTRAP_SRC;
      script.async = true;
      script.addEventListener('load', onLoad);
      script.addEventListener('error', onError);
      document.body.appendChild(script);
    }
    return () => {
      handlers.forEach(([n, h]) => window.removeEventListener(n, h));
      script?.removeEventListener('load', onLoad);
      script?.removeEventListener('error', onError);
    };
  }, []);

  const launch = useCallback(() => {
    const util = window.embeddedservice_bootstrap?.utilAPI;
    if (!util?.launchChat) return;
    util.launchChat();
    setChatOpen(true);
  }, []);

  if (chatOpen) return null; // Salesforce's window is showing; it has its own minimise and close controls

  const label = failed ? 'Chat unavailable' : ready ? 'Ask Mylapore' : 'Loading chat…';
  return (
    <button
      type="button"
      className={`${styles.launcher} ${ready ? '' : styles.waiting}`}
      onClick={launch}
      disabled={!ready || failed}
      aria-label={ready && !failed ? 'Open Mylapore Restaurant chat' : label}
      aria-live="polite"
    >
      <Mark />
      <span className={styles.label}>{label}</span>
    </button>
  );
}
