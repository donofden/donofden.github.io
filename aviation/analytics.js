'use strict';
(() => {
  if (document.documentElement.dataset.flightdeckRedirect === 'true') return;
  const id = 'G-NJ1QRCSFC3'; // Same GA4 property as the main site.
  const key = 'flightdeck.analytics.v1';
  const maxAge = 180 * 24 * 60 * 60 * 1000;
  const panel = document.getElementById('analytics-choice');
  const preferences = document.getElementById('analytics-preferences');
  const allowedTopics = new Set([...document.querySelectorAll('.nav-link[data-topic]')].map(el => el.dataset.topic));
  const allowedAngles = new Set(['perspective','top','side','underside','front','rear']);
  const allowedParts = new Set(['wing','propeller','spinner','cowling','windscreen','door','fuselage','strut','nosewheel','maingear','leading','trailing','tip','aileron','flap','fin','rudder','tailplane','elevator']);
  let active = false;
  let lastTopic = null;
  function currentTopic() {
    const slug = document.body.dataset.flightdeckTopic;
    return allowedTopics.has(slug) ? slug : 'home';
  }
  function locationFor(slug) {
    return location.origin + '/aviation/' + (slug === 'home' ? '' : slug + '/');
  }
  function remember(choice) {
    try { localStorage.setItem(key, JSON.stringify({choice, time:Date.now()})); return true; }
    catch { return false; }
  }
  function readChoice() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (value && Date.now()-value.time < maxAge && Date.now() >= value.time && ['allow','decline'].includes(value.choice)) return value.choice;
    } catch { /* No choice or storage unavailable: no automatic tracking. */ }
    return null;
  }
  function topic(slug) {
    if (!active || !allowedTopics.has(slug) || slug === lastTopic) return;
    lastTopic = slug;
    window.gtag('event','flightdeck_topic_view',{topic_id:slug,page_location:locationFor(slug),page_title:document.title});
  }
  function interaction(event, value) {
    if (!active) return;
    const sets = {flightdeck_animation_open:allowedTopics,flightdeck_aircraft_angle:allowedAngles,flightdeck_aircraft_part:allowedParts};
    if (!Object.hasOwn(sets,event) || !sets[event].has(value)) return;
    const parameter = event === 'flightdeck_aircraft_angle' ? 'aircraft_angle' : event === 'flightdeck_aircraft_part' ? 'aircraft_part' : 'topic_id';
    window.gtag('event',event,{[parameter]:value,page_location:locationFor(currentTopic())});
  }
  function start() {
    if (active) return;
    active = true;
    window['ga-disable-'+id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:locationFor(currentTopic())});
    const script = document.createElement('script');
    script.id='flightdeck-google-tag';
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
    topic(currentTopic());
  }
  document.getElementById('analytics-accept').addEventListener('click',()=>{remember('allow');panel.hidden=true;start();});
  document.getElementById('analytics-decline').addEventListener('click',()=>{
    const wasActive=active;
    const persisted=remember('decline');
    active=false; lastTopic=null; window['ga-disable-'+id]=true; panel.hidden=true;
    if(wasActive && persisted) location.reload();
  });
  preferences.addEventListener('click',()=>{panel.hidden=false;document.getElementById('analytics-accept').focus();});
  window.flightDeckAnalytics = {topic,interaction};
  preferences.hidden=false;
  const choice=readChoice();
  if(choice==='allow') start();
  else if(choice===null) panel.hidden=false;
})();
