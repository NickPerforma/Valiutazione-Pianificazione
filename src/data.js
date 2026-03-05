export const MONTHS = [
  "Febbraio","Marzo","Aprile","Maggio","Giugno",
  "Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"
];

export const AREAS = [
  {area:"Linee guida",obj:"Numeri prima delle opinioni",short:"Numeri"},
  {area:"Linee guida",obj:"Agenda protetta e disciplina",short:"Agenda"},
  {area:"Linee guida",obj:"Persone al centro",short:"Persone"},
  {area:"Credenza potenziante",obj:"Non lascio correre: intervengo subito e decido",short:"Non lascio correre"},
  {area:"Focus principale",obj:"Imprenditore",short:"Imprenditore"},
  {area:"Obiettivi raggiunti",obj:"Goal #1 EBITDA 10%",short:"EBITDA"},
  {area:"Obiettivi raggiunti",obj:"Goal #2 Meeting settimanale con il socio",short:"Meeting socio"},
  {area:"Obiettivi raggiunti",obj:"Goal #3 Turnover e venditori",short:"Turnover"},
  {area:"Obiettivi raggiunti",obj:"Goal #4 Marketing conversione mail \u2192 vendita",short:"Marketing"},
  {area:"Obiettivi raggiunti",obj:"Goal #5 Salesforce e processi automatici",short:"Salesforce"},
  {area:"Obiettivi raggiunti",obj:"Goal #6 Academy venditori",short:"Academy"},
  {area:"Obiettivi raggiunti",obj:"Goal #7 Marito/Padre",short:"Famiglia"},
  {area:"Obiettivi raggiunti",obj:"Goal #8 Sport e crescita personale",short:"Sport"},
  {area:"Obiettivi raggiunti",obj:"Goal #9 Scrivere 3 libri + Personal Branding",short:"Libri/Brand"},
];

export const AREA_COLORS = {
  "Linee guida": {accent:"#e94560"},
  "Credenza potenziante": {accent:"#f5a623"},
  "Focus principale": {accent:"#7b68ee"},
  "Obiettivi raggiunti": {accent:"#00d2ff"},
};

export const AREA_ICONS = {
  "Linee guida":"\u25C6",
  "Credenza potenziante":"\u26A1",
  "Focus principale":"\u25C9",
  "Obiettivi raggiunti":"\u2726"
};

const FEB_DATA = {
  0:{progress:50,good:"Ho tenuto in considerazione i numeri",improve:"",learned:""},
  1:{progress:80,good:"Ho pianificato",improve:"",learned:""},
  2:{progress:70,good:"Vista la rete vendita",improve:"",learned:""},
  3:{progress:50,good:"A volte lascio ancora correre",improve:"",learned:""},
  4:{progress:60,good:"",improve:"",learned:""},
  5:{progress:0,good:"Il lavoro operativo \u00e8 andato avanti mantenendo attenzione sul tema sotto target.",improve:"Necessit\u00e0 di strumenti pi\u00f9 semplici.",learned:""},
  6:{progress:25,good:"Il meeting fatto ha sbloccato condivisione di idee.",improve:"",learned:""},
  7:{progress:50,good:"I check quindicinali sono stati effettuati.",improve:"",learned:""},
  8:{progress:100,good:"Fatto primo brainstorming: avviato il lavoro di definizione.",improve:"Prossimo step tecnico.",learned:""},
  9:{progress:0,good:"",improve:"",learned:""},
  10:{progress:80,good:"Quasi tutte le giornate formative fatte.",improve:"",learned:""},
  11:{progress:20,good:"Fatto 2 serate di coppia.",improve:"",learned:""},
  12:{progress:80,good:"Obiettivo centrato: costanza mantenuta.",improve:"",learned:""},
  13:{progress:50,good:"Riscritto sommario del primo libro. Pubblicazione social mantenuta.",improve:"",learned:""},
};

export function makeEmpty() {
  const d = {};
  AREAS.forEach((_, i) => { d[i] = {progress:null,good:"",improve:"",learned:""}; });
  return d;
}

export function defaultData() {
  const d = {};
  MONTHS.forEach(m => { d[m] = makeEmpty(); });
  d["Febbraio"] = JSON.parse(JSON.stringify(FEB_DATA));
  return d;
}

export function colorForValue(v) {
  if (v == null) return "#333";
  if (v >= 80) return "#00e676";
  if (v >= 60) return "#00d2ff";
  if (v >= 40) return "#f5a623";
  if (v >= 20) return "#ff6b6b";
  return "#e94560";
}
