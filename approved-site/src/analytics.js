const sensitive = new Set(['email','phone','cpf','cnpj','token','auth','code','session','name','document']);
export function analyticsPath(href) {
  const url = new URL(href);
  for (const key of [...url.searchParams.keys()]) if (sensitive.has(key.toLowerCase())) url.searchParams.delete(key);
  return `${url.pathname}${url.search}${url.hash}`;
}
export function trackEvent(name, properties = {}) {
  const payload = { event_name:name, page_path:analyticsPath(location.href), ...properties };
  window.clarity?.('event',name);
  window.dispatchEvent(new CustomEvent('riegosdev:analytics',{detail:payload}));
}
export function installAnalytics() {
  const id = import.meta.env.VITE_CLARITY_PROJECT_ID;
  if (id) {
    window.clarity ||= function(...args) { (window.clarity.q ||= []).push(args); };
    const script=document.createElement('script'); script.id='microsoft-clarity'; script.async=true;
    script.src=`https://www.clarity.ms/tag/${encodeURIComponent(id)}`; document.head.append(script);
  }
  trackEvent('page_viewed',{page_title:document.title});
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a[href]'); if (!link) return;
    if (link.href.startsWith('https://wa.me/')) trackEvent('whatsapp_clicked',{cta_location:link.closest('header')?'header':'page',destination_type:'whatsapp'});
    else if (link.href.startsWith('https://www.instagram.com/')) trackEvent('outbound_link_clicked',{destination_type:'instagram',link_location:'header'});
    else if (link.getAttribute('href').startsWith('#')) trackEvent('nav_clicked',{target_id:link.hash.slice(1)});
  });
}
