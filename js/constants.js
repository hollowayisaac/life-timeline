const PAD     = 80;
const SPAN_H  = 22;
const SPAN_G  = 4;
const PIN_MIN = 16;
const PIN_STP = 19;
const MS_DAY  = 86400000;
const THUMB_W      = 46;
const THUMB_TAG    = 13;
const THUMB_LABEL  = 14;
const THUMB_CARD_H = THUMB_W + THUMB_TAG + THUMB_LABEL + 6;
const THUMB_GAP    = 4;
const PT_THUMB     = 30;

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CATS = [
  { id:'music',  label:'Music',         icon:'🎵', color:'#a855f7' },
  { id:'tv',     label:'TV & Shows',    icon:'📺', color:'#3b82f6' },
  { id:'movies', label:'Movies',        icon:'🎬', color:'#f97316' },
  { id:'books',  label:'Books',         icon:'📚', color:'#22c55e' },
  { id:'travel', label:'Travel',        icon:'✈️',  color:'#06b6d4' },
  { id:'work',   label:'Work / School', icon:'💼', color:'#eab308' },
  { id:'people', label:'People',        icon:'❤️',  color:'#ec4899' },
  { id:'health', label:'Health',        icon:'💪', color:'#10b981' },
  { id:'other',  label:'Other',         icon:'📌', color:'#94a3b8' },
];

const ITYPES = [
  { id:'album',  label:'Album',   icon:'💿', hint:'Artist name',       searchable:true,  searchLabel:'Search iTunes' },
  { id:'song',   label:'Song',    icon:'🎵', hint:'Artist name',       searchable:true,  searchLabel:'Search iTunes' },
  { id:'movie',  label:'Movie',   icon:'🎬', hint:'Director / Year',   searchable:true,  searchLabel:'Search Movies' },
  { id:'tv',     label:'TV Show', icon:'📺', hint:'Season / Network',  searchable:true,  searchLabel:'Search TV Shows' },
  { id:'book',   label:'Book',    icon:'📚', hint:'Author',            searchable:true,  searchLabel:'Search Books' },
  { id:'game',   label:'Game',    icon:'🎮', hint:'Studio / Platform', searchable:false, searchLabel:'' },
  { id:'custom', label:'Other',   icon:'📌', hint:'Details',           searchable:false, searchLabel:'' },
];
