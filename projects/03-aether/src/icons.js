const paths = {
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  left: 'M20 12H4m7 7-7-7 7-7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  open: 'M5 19 19 5M6 5h13v13',
  close: 'M5 5l14 14M5 19 19 5',
  reset: 'M4 10a8.1 8.1 0 1 1 .6 6M4 4v6h6',
  drag: 'M5 10c-6 1-5 6 7 6 11 0 13-5 7-6M9 13l-3 3 3 3M5 12a7 7 0 0 1 14 0M7 18a7 7 0 0 0 11-1',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  exit: 'M9 3v6H3m12-6v6h6m-6 12v-6h6M9 21v-6H3',
  info: 'M12 11v6m0-10v.3M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0',
  orbit:
    'M14 12a2 2 0 1 0-4 0 2 2 0 0 0 4 0M4 15a8.6 8.6 0 0 1 13-10m3 4a8.6 8.6 0 0 1-13 10m-3-7L2 15l4 1m12-8 4 1-2-4',
  sun: 'M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  span: 'M3 4v16M21 4v16M6 12h12m-3-3 3 3-3 3M9 9l-3 3 3 3',
}
export function icon(name) {
  return (
    '<svg aria-hidden="true" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" viewBox="0 0 24 24"><path d="' +
    paths[name] +
    '"/></svg>'
  )
}
