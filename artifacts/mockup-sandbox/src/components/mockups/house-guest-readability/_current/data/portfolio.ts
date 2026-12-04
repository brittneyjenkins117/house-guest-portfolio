import { roomGeometry } from './room-geometry.ts';
import { skrewballCase } from './skrewball-case.ts';

export type RoomObject = {
  id: string;
  title: string;
  objectName: string;
  hint: string;
  section: string;
  kind: 'work' | 'editorial' | 'career' | 'contact' | 'placeholder' | 'easter-egg';
  navigation: 'primary' | 'secondary' | 'discovery';
  note: string;
  path: string | null;
  motionPath?: string;
  labelPosition?: { x: number; y: number; side?: 'top' | 'right' | 'bottom' | 'left' };
};

type Destination = Omit<RoomObject, 'path' | 'motionPath' | 'labelPosition'>;

// Order is deliberate: only these first five destinations belong in the primary index.
const destinations: Destination[] = [
  { id: 'television', title: 'The Work', objectName: 'Television', hint: 'Featured work', section: 'The Work', kind: 'work', navigation: 'primary', note: 'Skrewball × Bingo Loco: the creative treatment followed by Pernod Ricard - SKREWBALL ACTIVATION. Explore the idea and the activation film.' },
  { id: 'tapes', title: 'Projects', objectName: 'VHS collection', hint: 'Case studies', section: 'Projects', kind: 'work', navigation: 'primary', note: 'Selected projects and the thinking, creative direction, execution, and leadership behind them.' },
  { id: 'refrigerator', title: 'The Process', objectName: 'Fridge', hint: 'How Brittney thinks', section: 'The Process', kind: 'editorial', navigation: 'primary', note: 'From problem to idea to experience. Explore the Skrewball × Bingo Loco treatment and its show-flow thinking.' },
  { id: 'newspaper', title: 'About', objectName: 'Newspaper + books', hint: 'Who she is, what she leads', section: 'About + Capabilities', kind: 'career', navigation: 'primary', note: 'Who is Brittney Jenkins, and what can she be hired to lead?' },
  { id: 'telephone', title: 'Contact', objectName: 'Telephone + table + chair', hint: 'Wanna make something?', section: 'Contact', kind: 'contact', navigation: 'primary', note: 'Email, LinkedIn, and contact information are pending.' },
  { id: 'credential', title: 'Arena credential', objectName: 'Arena credential', hint: 'Grand Rapids Rise', section: 'Grand Rapids Rise', kind: 'work', navigation: 'secondary', note: 'Professional Sports / Game Presentation' },
  { id: 'answering-machine', title: 'Answering machine', objectName: 'Answering machine', hint: 'Collaborator messages', section: 'Testimonials', kind: 'placeholder', navigation: 'secondary', note: 'Testimonials and collaborator messages. Approved recordings and transcripts have not yet been supplied.' },
  { id: 'record-player', title: 'Record player', objectName: 'Record player', hint: 'Music + entertainment', section: 'Music + Entertainment', kind: 'editorial', navigation: 'secondary', note: 'Music direction, entertainment programming, show pacing, and audience energy. Audio assets pending.' },
  { id: 'controller', title: 'Controller', objectName: 'Controller', hint: 'A forgotten cartridge', section: 'BODEGA RUN ’98', kind: 'easter-egg', navigation: 'secondary', note: 'GET THE BEC. CATCH THE TRAIN.' },
  { id: 'couch', title: 'The couch', objectName: 'Couch', hint: 'A closer look', section: 'A Closer Look', kind: 'editorial', navigation: 'discovery', note: 'Brittney Jenkins - Creative Director + Executive Producer. A closer look at the person behind the work.' },
  { id: 'door', title: 'Front door', objectName: 'Front door', hint: 'Departure', section: 'Departure', kind: 'easter-egg', navigation: 'discovery', note: 'Headed out?' },
  { id: 'lamp', title: 'Lamp', objectName: 'Lamp', hint: 'A little more light', section: 'Lamp', kind: 'easter-egg', navigation: 'discovery', note: 'The room gets a little warmer.' },
  { id: 'window', title: 'Window', objectName: 'Window', hint: 'Outside, for a moment', section: 'Window', kind: 'easter-egg', navigation: 'discovery', note: 'A quiet pause at the fourth wall.' },
  { id: 'magazine', title: 'Magazine', objectName: 'Magazine', hint: 'A quick read', section: 'Magazine', kind: 'easter-egg', navigation: 'discovery', note: 'The pages are full of room for another story.' },
  { id: 'plant', title: 'Plant', objectName: 'Plant', hint: 'Still growing', section: 'Plant', kind: 'easter-egg', navigation: 'discovery', note: 'A tiny reminder that good things take time.' },
  { id: 'painting', title: 'Nina Simone', objectName: 'Nina Simone picture', hint: 'A hidden soundtrack', section: 'Nina Simone \u2014 Baltimore', kind: 'easter-egg', navigation: 'discovery', note: 'Discover Nina Simone\u2019s Baltimore through the official audio player.' },
];

// Geometry always refers to the current photo. Unidentified details have no guessed target.
export const roomObjects: RoomObject[] = destinations.map((item) => ({
  ...item,
  path: roomGeometry[item.id]?.path ?? null,
  motionPath: roomGeometry[item.id]?.motionPath,
  labelPosition: roomGeometry[item.id]?.labelPosition,
}));
export const primaryObjects = roomObjects.filter((item) => item.navigation === 'primary');

export const projects = [
  { name: skrewballCase.title, category: 'Brand Activation / Live Entertainment', group: 'work' },
  { name: 'Grand Rapids Rise', category: 'Professional Sports / Game Presentation', group: 'work' },
  { name: 'Bingo Loco', category: 'Live Entertainment / Touring', group: 'work' },
  { name: 'Rave Round', category: 'Experiential Innovation / Show Design', group: 'work' },
  { name: 'Real By Design', category: 'Creative Strategy / Consulting', group: 'work' },
  { name: 'Lesbians Who Tech', category: 'Speaking / Thought Leadership', group: 'work' },
  { name: 'Selected Work', category: 'Additional approved projects', group: 'work' },
  { name: 'CINE IT!', category: 'Original IP / Pitch phase', group: 'pitch' },
  { name: 'Bingo Loco × IRL', category: 'Sponsorship pitch / 90-minute pre-show', group: 'pitch' },
  { name: 'R&B & Salsa with Fe', category: 'Sponsorship Strategy / Live Entertainment', group: 'pitch' },
];

// Add only verified, citable metrics here: { label, value, source }. Empty on purpose.
export const verifiedMetrics: { label: string; value: string; source: string }[] = [];

export const capabilities = [
  'Creative Direction', 'Executive Production', 'Experiential', 'Live Entertainment',
  'Professional Sports / Game Presentation', 'Show Design', 'Storytelling',
  'Creative Strategy', 'Creative Operations', 'Team Leadership',
];

export const industries = ['Professional sports / game presentation', 'Live entertainment', 'Experiential'];

export const processTopics = [
  'Strategy', 'Research', 'Creative concepts', 'Treatments', 'Moodboards', 'Storytelling',
  'Storyboards', 'Experience maps', 'Show flows', 'Run of show development',
  'Production thinking', 'Visual references', 'Iteration', 'Creative decision-making',
  'Before / after', 'Behind the scenes',
];
