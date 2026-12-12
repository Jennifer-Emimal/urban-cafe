const paths = {
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
  'arrow-left': <><path d="M20 12H5m6-6-6 6 6 6" /></>,
  badge: <><path d="m12 3 2 2 3-.1.7 2.8 2.3 2-1.6 2.7.7 3-3 .5-2 2.4-2.7-1.3-2.7 1.3-2-2.4-3-.5.7-3L3.8 11l2.3-2 .7-2.8 3 .1 2.2-2.3Z" /><path d="m8.5 12 2.2 2.2 4.8-4.8" /></>,
  burger: <><path d="M4 10a8 8 0 0 1 16 0H4Zm0 2h16v3H4zm2 5h12l1 3H5l1-3Z" /><path d="M7 13h.01M12 13h.01M17 13h.01" /></>,
  chart: <><path d="M4 20v-8h4v8m2 0V7h4v13m2 0V3h4v17" /><path d="M2 20h20" /></>,
  chef: <><path d="M6 13a4 4 0 1 1 1-7.9A5 5 0 0 1 17 7a3 3 0 1 1 1 6v7H6v-7Z" /><path d="M6 16h12" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
  close: <><path d="M6 6l12 12M18 6 6 18" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  coffee: <><path d="M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V9Zm12 2h2a2 2 0 0 1 0 4h-2" /><path d="M8 5c0-1 1-1 1-2m4 2c0-1 1-1 1-2M5 22h14" /></>,
  document: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5M9 12h6m-6 4h6" /></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v4h14v-4" /></>,
  facebook: <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v5h4v-5h3l1-4h-4V9a1 1 0 0 1 1-1Z" />,
  fries: <><path d="m6 8 2 13h8l2-13H6Z" /><path d="m7 8 1-5m3 5V2m3 6 1-5m3 5 1-4" /></>,
  group: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20v-1a6 6 0 0 1 12 0v1H3Zm13-5a5 5 0 0 1 5 5h-4" /></>,
  handshake: <><path d="m3 9 4-4 5 2 3-1 6 4-5 8-5-2-4 2-5-4Z" /><path d="m8 7 4 3 3-1m-7 6 3 2m-1-4 3 2m0-4 3 2" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  leaf: <><path d="M20 4c-9 0-15 3-15 10a6 6 0 0 0 6 6c7 0 9-7 9-16Z" /><path d="M4 21c3-5 6-8 12-12" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  message: <><path d="M4 5h16v12H9l-5 4V5Z" /><path d="M8 9h8m-8 4h5" /></>,
  minus: <path d="M5 12h14" />,
  moon: <path d="M20.7 14.4A8.8 8.8 0 0 1 9.6 3.3 9 9 0 1 0 20.7 14.4Z" />,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.7L7.7 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.7-.6l2.8.5a2 2 0 0 1 1.7 2Z" />,
  pizza: <><path d="M3 7a18 18 0 0 1 18 0L12 21 3 7Z" /><circle cx="10" cy="11" r="1" /><circle cx="15" cy="9" r="1" /><circle cx="13" cy="15" r="1" /></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  play: <><path d="M8 5v14l11-7-11-7Z" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  rocket: <><path d="M12 15 9 12c.5-4 3-7 9-9 1 6-2 8.5-6 9Z" /><path d="m9 12-4 1-2 4 5-1m4-1 1 4 4 2-1-5" /><circle cx="15" cy="8" r="1" /></>,
  sandwich: <><path d="m4 9 8-5 8 5-8 5-8-5Z" /><path d="m4 12 8 5 8-5m-16 3 8 5 8-5" /></>,
  send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  shake: <><path d="M7 8h10l-1 13H8L7 8Zm-1 0h12l-1-3H7l-1 3Z" /><path d="m13 5 3-3m-6 6 1 10" /></>,
  store: <><path d="M3 10h18v11H3z" /><path d="m2 10 2-6h16l2 6M7 10v11m5-11v11m5-11v11" /><path d="M2 10c0 2 3 2 3 0 0 2 4 2 4 0 0 2 5 2 5 0 0 2 4 2 4 0 0 2 4 2 4 0" /></>,
  target: <><circle cx="11" cy="13" r="8" /><circle cx="11" cy="13" r="4" /><path d="m21 3-8 8m3-8h5v5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18m-5 5h2" /><path d="M6 5V3h12v2" /></>,
  waffle: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M9 4v16m6-16v16M4 9h16m-16 6h16" /></>,
  whatsapp: <><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.2-4.7A8.5 8.5 0 1 1 20.5 11.8Z" /><path d="M8.1 7.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 2c.1.3.1.5-.1.7l-.6.7c-.2.2-.1.4 0 .6.6 1.1 1.5 2 2.6 2.6.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.7-.1l1.9.9c.3.1.5.3.5.5 0 .3-.2 1.3-.9 1.8-.7.5-1.6.7-2.7.3-1.2-.4-2.8-1.2-4.2-2.6-1.3-1.3-2.2-2.9-2.6-4.1-.4-1.1-.1-2.1.4-2.8Z" /></>,
  wrap: <><path d="m6 4 13 3-5 14-9-5L6 4Z" /><path d="m7 8 9 2m-10 2 8 2m-9 1 6 2" /></>,
  youtube: <><rect x="3" y="6" width="18" height="12" rx="4" /><path d="m10 9 5 3-5 3V9Z" /></>,
}

export default function Icon({ name, size = 20, className }) {
  return (
    <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}
