import leonRoom from '../assets/cats/leon-room.webp';
import pjRoom from '../assets/cats/pj-room.webp';
import leonPortrait from '../assets/cats/photos/leon-portrait.webp';
import leonBow from '../assets/cats/photos/leon-bow.webp';
import leonCloseup from '../assets/cats/photos/leon-closeup.webp';
import leonWindow from '../assets/cats/photos/leon-window.webp';
import together from '../assets/cats/photos/together.webp';
import pjResting from '../assets/cats/photos/pj-resting.webp';
import pjPortrait from '../assets/cats/photos/pj-portrait.webp';
import pjSitting from '../assets/cats/photos/pj-sitting.webp';
import pjTable from '../assets/cats/photos/pj-table.webp';
import pjBow from '../assets/cats/photos/pj-bow.webp';
import togetherBed from '../assets/cats/photos/together-bed.webp';

export type RoomCat = {
  id: 'leon' | 'pj';
  name: string;
  image: string;
  placement: { left: number; baseline: number; width: number };
  silhouette: string;
  photos: { src: string; alt: string; caption: string }[];
};

// Deliberately separate from roomObjects: these are unannounced discoveries,
// not portfolio destinations or entries in the accessible object index.
export const roomCats: RoomCat[] = [
  {
    id: 'leon',
    name: 'Leon',
    image: leonRoom,
    placement: { left: 157, baseline: 224, width: 28 },
    silhouette: 'polygon(86.7% 0%, 89.8% .4%, 92.2% 1.5%, 96.1% 6.6%, 96.1% 12.2%, 94.5% 14.4%, 95.3% 17.3%, 90.6% 21.8%, 90.6% 24%, 92.2% 27.3%, 92.2% 31.4%, 97.7% 37.3%, 100% 45.8%, 99.2% 52%, 89.1% 64.2%, 89.1% 71.2%, 86.7% 76%, 86.7% 81.2%, 85.2% 85.2%, 85.9% 92.6%, 93% 94.5%, 93% 97.4%, 91.4% 98.5%, 79.7% 98.5%, 78.1% 99.6%, 70.3% 100%, 63.3% 99.3%, 60.2% 97.8%, 59.4% 94.8%, 56.3% 94.8%, 56.3% 96.3%, 51.6% 98.2%, 43% 98.2%, 39.1% 96.7%, 34.4% 96.3%, 16.4% 96.7%, 7% 95.6%, 3.1% 94.5%, .8% 90.8%, 2.3% 85.6%, 2.3% 80.1%, 0% 73.1%, 3.1% 68.6%, 7.8% 57.2%, 12.5% 52.4%, 21.1% 47.2%, 32% 42.1%, 36.7% 41.7%, 45.3% 39.9%, 47.7% 38.7%, 50.8% 36.5%, 58.6% 32.5%, 51.6% 32.1%, 47.7% 30.3%, 42.2% 30.6%, 38.3% 31.4%, 43.8% 29.2%, 39.1% 29.5%, 42.2% 28%, 39.8% 28%, 42.2% 26.2%, 41.4% 21.4%, 43.8% 19.6%, 43% 18.1%, 46.9% 16.2%, 45.3% 11.8%, 42.2% 9.2%, 40.6% 5.5%, 42.2% 4.4%, 47.7% 5.2%, 60.9% 12.5%, 65.6% 12.5%, 69.5% 11.8%, 71.9% 9.6%, 75% 8.5%, 77.3% 4.8%, 81.3% 1.5%)',
    photos: [
      { src: leonPortrait, alt: 'Leon, the grey cat, sitting beside a patterned cushion.', caption: 'Leon' },
      { src: leonWindow, alt: 'Leon sitting beside a window with his paws together.', caption: 'Leon' },
      { src: leonBow, alt: 'Leon wearing an orange bow tie.', caption: 'Leon' },
      { src: leonCloseup, alt: 'A close-up photograph of Leon’s grey face and large ears.', caption: 'Leon' },
      { src: together, alt: 'Leon and PJ resting together against a green cushion.', caption: 'Leon + PJ' },
    ],
  },
  {
    id: 'pj',
    name: 'PJ',
    image: pjRoom,
    placement: { left: 361.3, baseline: 309, width: 71.4 },
    silhouette: 'polygon(5.5% 0%, 10.9% 1.2%, 20.3% 14.6%, 21.1% 18.3%, 27.3% 17.1%, 31.3% 19.5%, 38.3% 8.5%, 43% 6.1%, 43% 11%, 39.1% 23.2%, 39.8% 28%, 38.3% 29.3%, 39.8% 34.1%, 38.3% 45.1%, 43% 45.1%, 48.4% 40.2%, 57.8% 37.8%, 71.9% 40.2%, 82.8% 45.1%, 87.5% 52.4%, 89.1% 52.4%, 98.4% 68.3%, 100% 73.2%, 99.2% 84.1%, 97.7% 84.1%, 95.3% 87.8%, 76.6% 90.2%, 56.3% 87.8%, 53.1% 91.5%, 23.4% 96.3%, 18.8% 100%, 9.4% 100%, 7% 96.3%, 1.6% 96.3%, 0% 93.9%, 0% 89%, 1.6% 86.6%, 9.4% 84.1%, 14.8% 76.8%, 13.3% 69.5%, 11.7% 68.3%, 14.8% 54.9%, 14.1% 37.8%, 6.3% 22%, 3.9% 8.5%)',
    photos: [
      { src: pjResting, alt: 'PJ, the brown cat, resting on a green sofa.', caption: 'PJ' },
      { src: pjPortrait, alt: 'A close-up of PJ’s brown face and pointed ears.', caption: 'PJ' },
      { src: pjSitting, alt: 'PJ sitting on a textured grey rug.', caption: 'PJ' },
      { src: pjTable, alt: 'PJ sitting on a wooden table.', caption: 'PJ' },
      { src: pjBow, alt: 'PJ wearing a black bow tie.', caption: 'PJ' },
      { src: togetherBed, alt: 'PJ in front of Leon while the two cats rest together.', caption: 'PJ + Leon' },
    ],
  },
];
