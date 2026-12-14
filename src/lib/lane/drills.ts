import type { Stroke, TechFocus } from "./types";

export interface Drill {
  id: string;
  name: string;
  stroke: Stroke;
  focus: TechFocus[];
  description: string;
}

export const DRILLS: Drill[] = [
  { id: "catchup", name: "Catch-up", stroke: "SL", focus: ["presa"], description: "Un braccio parte solo quando l'altro lo ha raggiunto davanti. Allunga la bracciata e cura l'entrata in acqua." },
  { id: "fingertip", name: "Fingertip drag", stroke: "SL", focus: ["presa"], description: "Nel recupero trascina la punta delle dita sull'acqua: gomito alto e spalla rilassata." },
  { id: "fist", name: "Pugni chiusi", stroke: "SL", focus: ["presa"], description: "Nuota a pugni chiusi per sentire la trazione con l'avambraccio. Ultima vasca a mani aperte." },
  { id: "6kick", name: "6 gambe – 1 braccio", stroke: "SL", focus: ["gambe", "respirazione"], description: "Sei battute sul fianco, una bracciata, cambio lato. Migliora rotazione ed equilibrio." },
  { id: "zipper", name: "Zip", stroke: "SL", focus: ["presa"], description: "Nel recupero il pollice risale lungo il fianco fino all'ascella come una cerniera." },
  { id: "single-arm", name: "Un braccio", stroke: "SL", focus: ["presa", "respirazione"], description: "Un solo braccio lavora, l'altro resta avanti. Respira sul lato del braccio che tira." },
  { id: "bilateral", name: "Respirazione 3-5-7", stroke: "SL", focus: ["respirazione"], description: "Respira ogni 3, 5, 7 bracciate per vasca. Controllo dell'espirazione in acqua." },
  { id: "tarzan", name: "Tarzan", stroke: "SL", focus: ["respirazione"], description: "Stile libero a testa alta, sguardo avanti. Utile per l'avvistamento in acque libere." },
  { id: "scull-front", name: "Sculling frontale", stroke: "SL", focus: ["presa"], description: "Braccia avanti, mani disegnano un 8 orizzontale. Sensibilità sull'acqua." },
  { id: "kick-side", name: "Gambe sul fianco", stroke: "SL", focus: ["gambe"], description: "Battuta sul fianco con un braccio avanti. Gambe dai fianchi, caviglie morbide." },
  { id: "vertical-kick", name: "Gambe verticali", stroke: "SL", focus: ["gambe"], description: "In acqua alta, braccia incrociate al petto, battuta verticale per 20–30 secondi." },
  { id: "back-single", name: "Dorso un braccio", stroke: "DO", focus: ["presa"], description: "Un braccio lungo i fianchi, l'altro lavora. Rotazione della spalla in uscita." },
  { id: "back-double", name: "Dorso doppio braccio", stroke: "DO", focus: ["presa"], description: "Entrambe le braccia insieme: stabilizza il bacino e allunga la presa." },
  { id: "back-spin", name: "Spin dorso", stroke: "DO", focus: ["presa"], description: "Bracciate rapidissime per 10 m, poi ritmo normale. Lavoro sulla frequenza." },
  { id: "back-glass", name: "Bicchiere in fronte", stroke: "DO", focus: ["gambe"], description: "Gambe a dorso con testa ferma come se avessi un bicchiere sulla fronte." },
  { id: "breast-2k1p", name: "Rana 2 gambe 1 braccio", stroke: "RA", focus: ["gambe"], description: "Due colpi di gambe per ogni bracciata. Scivolamento lungo e allineato." },
  { id: "breast-pull-flutter", name: "Braccia rana gambe SL", stroke: "RA", focus: ["presa"], description: "Bracciata di rana con battuta di stile: tempi di respirazione e presa rapida." },
  { id: "breast-glide", name: "Rana scivolata 3\"", stroke: "RA", focus: ["subacquee"], description: "Tieni la posizione affusolata 3 secondi a ogni ciclo." },
  { id: "breast-pullout", name: "Filata subacquea rana", stroke: "RA", focus: ["subacquee", "virate"], description: "Dopo ogni virata: bracciata lunga subacquea, delfinata, gambata, uscita." },
  { id: "fly-single", name: "Delfino un braccio", stroke: "DF", focus: ["presa"], description: "Un braccio alla volta con due ondulazioni per ciclo. Respirazione laterale." },
  { id: "fly-332", name: "Delfino 3-3-2", stroke: "DF", focus: ["presa"], description: "3 bracciate destro, 3 sinistro, 2 complete. Ritmo e coordinazione." },
  { id: "fly-body", name: "Ondulazione", stroke: "DF", focus: ["gambe", "subacquee"], description: "Ondulazione dal petto con braccia avanti: la spinta nasce dal busto." },
  { id: "dolphin-back", name: "Delfinata sul dorso", stroke: "DF", focus: ["subacquee"], description: "Ondulazioni sott'acqua sulla schiena, braccia in streamline." },
  { id: "streamline", name: "Streamline 15 m", stroke: "SL", focus: ["subacquee"], description: "Uscita dal muro in streamline perfetta fino a 15 m con delfinate." },
  { id: "flip-turn", name: "Virate in centro vasca", stroke: "SL", focus: ["virate"], description: "Capriola a metà vasca senza muro: rotazione compatta e mento al petto." },
  { id: "turn-approach", name: "Avvicinamento al muro", stroke: "SL", focus: ["virate"], description: "Ultimi 5 m senza respirare, capriola rapida, spinta sul fianco." },
  { id: "open-turn", name: "Virata aperta", stroke: "RA", focus: ["virate"], description: "Tocco a due mani, gomito indietro, rotazione rapida sul fianco." },
  { id: "im-transition", name: "Cambi misti", stroke: "MX", focus: ["virate"], description: "25 + 25 sulle transizioni DF-DO, DO-RA, RA-SL curando la virata regolamentare." },
  { id: "hypoxic", name: "Ipossica controllata", stroke: "SL", focus: ["respirazione"], description: "Respira ogni 5 o 7 bracciate a ritmo facile. Interrompi se senti fame d'aria." },
  { id: "sight", name: "Avvistamento", stroke: "SL", focus: ["respirazione"], description: "Ogni 6 bracciate alza lo sguardo in avanti, poi respira lateralmente." },
  { id: "scull-rev", name: "Sculling inverso", stroke: "SL", focus: ["presa"], description: "Dita verso il fondo, mani che ondeggiano: avanzi con i piedi. Controllo della presa." },
  { id: "kick-board", name: "Gambe con tavoletta", stroke: "SL", focus: ["gambe"], description: "Battuta continua con tavoletta, viso in acqua e respiro frontale." },
];

export const drillById = (id: string) => DRILLS.find((d) => d.id === id);
