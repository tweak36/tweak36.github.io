// Only packaged for tweakfails.com. Load the Firebase web stream's Google tag after opt-in.
(() => {
  if (location.origin !== 'https://tweakfails.com') return;
  const id = 'G-MXE9RL1MWK';
  const disabled = 'ga-disable-' + id;
  let started = false;
  let enabled = false;
  function tag() { window.dataLayer.push(arguments); }
  const adsOff = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  window.zestyWebsiteAnalytics = {
    setConsent() {},
    setCollectionEnabled(value) {
      enabled = value === true;
      window[disabled] = !enabled;
      if (!started && !enabled) return;
      if (started) {
        tag('consent', 'update', { ...adsOff, analytics_storage: enabled ? 'granted' : 'denied' });
        return;
      }
      started = true;
      window.dataLayer = window.dataLayer || [];
      tag('consent', 'default', { ...adsOff, analytics_storage: 'granted' });
      tag('js', new Date());
      tag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(script);
    },
    logEvent(name, params) {
      if (enabled && (name.startsWith('continue_') || ['practice_start', 'practice_booster', 'booster_used', 'first_board_open', 'first_campaign_move', 'level_preview', 'level_skip', 'level_retry', 'level_fail', 'welcome_refill_offer', 'welcome_refill_used', 'level_start', 'level_end', 'level_complete', 'level_first_move', 'level_first_diagonal', 'level_goal_met',
        'level_moves_exhausted', 'squeeze_view', 'squeeze_goal', 'squeeze_complete', 'star_basket_ready',
        'star_basket_open', 'orchard_grown'].includes(name))) {
        tag('event', name, { ...params, send_to: id });
      }
    },
  };
})();
