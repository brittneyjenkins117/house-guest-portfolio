// Silhouettes for player-one-interactive.webp, in its 1024 × 576 coordinate space.
// Missing objects deliberately have no scene target; their destinations stay in the index.
type Geometry = {
  path: string;
  motionPath?: string;
  labelPosition: { x: number; y: number; side?: 'top' | 'right' | 'bottom' | 'left' };
};

// Non-interactive occlusion only: the table remains in the photo, never a destination.
export const coffeeTableOcclusion = 'M330 389 L364 382 L364 365 L368 346 L375 333 L399 330 L419 373 L420 389 L425 357 L439 356 L446 392 L450 391 L450 351 L476 347 L481 354 L534 354 L539 362 L615 366 L614 381 L630 381 L633 401 L660 395 L665 402 L652 414 L652 465 L640 473 L632 422 L488 452 L361 416 L352 463 L342 463 L342 411 L330 402 Z';

export const roomGeometry: Record<string, Geometry> = {
  television: {
    path: 'M25 245 L119 228 L132 233 L137 330 L129 341 L69 355 L25 339 Z',
    labelPosition: { x: 14, y: 47, side: 'right' },
  },
  tapes: {
    // VHS stack only; the record crate below is not part of Projects.
    path: 'M17 360 L63 352 L83 357 L85 369 L89 371 L90 384 L78 398 L15 395 L16 386 L12 384 L13 372 L19 369 Z',
    labelPosition: { x: 10, y: 69, side: 'right' },
  },
  credential: {
    path: 'M424 194 L442 195 L443 200 L440 201 L425 200 Z',
    labelPosition: { x: 48, y: 30, side: 'top' },
  },
  controller: {
    // A secondary nostalgic controller, separate from the newspaper About target.
    path: 'M538 403 Q544 399 550 403 L560 403 Q568 398 576 404 L584 413 Q588 429 577 426 L570 420 L547 420 L540 426 Q530 426 534 414 Z',
    labelPosition: { x: 59, y: 73, side: 'right' },
  },
  'answering-machine': {
    path: 'M942 269 L963 263 L992 270 L997 281 L990 289 L962 291 L944 284 Z',
    labelPosition: { x: 98, y: 41, side: 'left' },
  },
  telephone: {
    // Closely trace the phone, side table and chair as one Contact corner.
    // Reverse-wound interior contours exclude the floor through the open frame.
    // The foreground record player stays outside this silhouette.
    path: 'M856 351 Q865 345 883 345 L911 347 L923 348 Q930 339 939 337 L948 337 L971 344 L976 353 Q982 356 984 363 L983 369 Q975 374 959 377 L963 396 L966 403 L977 382 L995 354 Q1008 341 1024 348 L1024 400 L1014 430 L995 467 L981 483 L974 491 L964 492 L952 497 L941 502 L926 506 L918 513 L915 520 L900 530 L881 538 L865 539 L832 523 L806 514 L801 537 L795 536 L800 512 L787 507 Q782 504 781 497 L782 488 L786 480 Q780 470 783 458 L785 450 L795 441 L800 435 L813 431 L828 428 L840 421 L851 418 L859 420 L863 419 L866 399 L869 371 Q860 366 854 359 Z M875 375 L871 394 Q881 395 895 399 L902 392 L905 379 Z M868 403 L862 423 L873 428 L884 418 L893 406 Q879 400 868 403 Z M960 379 L962 396 L971 389 L978 375 Z',
    // Keep the handset itself gently animated inside the larger contact target.
    motionPath: 'M920 351 Q928 340 939 337 L948 337 L971 344 L976 353 L971 366 L958 371 L928 367 L916 360 Z',
    labelPosition: { x: 89, y: 57, side: 'top' },
  },
  newspaper: {
    // Separate contours for the newspaper and neighboring book stack only.
    path: 'M441 406 L488 390 L533 401 L533 408 L492 420 L441 410 Z M456 365 L494 356 L527 361 L530 375 L533 380 L531 390 L485 386 L453 378 L453 372 Z',
    // Keep the original paper-only animation.
    motionPath: 'M441 406 L488 390 L533 401 L533 408 L492 420 L441 410 Z',
    labelPosition: { x: 48, y: 70, side: 'top' },
  },
  door: {
    path: 'M808 84 L892 84 L883 289 L801 285 Z',
    labelPosition: { x: 83, y: 32, side: 'left' },
  },
  couch: {
    path: 'M278 291 L292 282 L341 268 L341 263 L434 247 L442 236 Q447 230 459 234 L531 237 L628 241 L724 244 L754 252 L757 272 L784 279 Q790 282 788 298 L789 369 L780 388 L764 399 L695 394 L683 388 L592 383 L569 375 L464 371 L433 369 L382 369 L310 357 L280 352 L275 344 L272 307 Z',
    labelPosition: { x: 57, y: 38, side: 'top' },
  },
  'record-player': {
    path: 'M940 506 L966 490 L993 494 L1024 506 L1024 562 L997 559 L928 540 L929 518 Z',
    labelPosition: { x: 89, y: 87, side: 'left' },
  },
  lamp: {
    path: 'M91 179 L94 153 L116 151 L124 175 L115 181 L113 204 L124 211 L122 216 L99 216 L97 211 L108 205 L108 181 Z',
    labelPosition: { x: 7, y: 30, side: 'bottom' },
  },
  window: {
    path: 'M73 58 L188 76 L188 218 L147 225 L131 225 L129 218 L83 225 L73 212 Z',
    labelPosition: { x: 14, y: 12, side: 'right' },
  },
  refrigerator: {
    // Only the exposed fridge; exclude the counter, stool, and foreground couch.
    path: 'M368 124 L435 124 L436 175 L421 175 L418 181 L420 189 L402 190 L402 194 L413 194 L413 211 L419 217 L416 233 L412 250 L391 254 L372 253 Z',
    labelPosition: { x: 36, y: 25, side: 'left' },
  },
  plant: {
    path: 'M745 256 L741 229 L727 220 L708 218 L704 214 L730 217 L725 208 L711 201 L704 195 L716 194 L736 208 L729 194 L721 181 L723 175 L736 191 L739 207 L742 183 L748 172 L752 167 L752 184 L748 210 L760 185 L768 178 L772 174 L770 188 L755 217 L775 201 L784 201 L776 213 L756 226 L765 227 L774 233 L761 235 L751 231 L753 257 Z',
    labelPosition: { x: 72, y: 32, side: 'top' },
  },
  painting: {
    path: 'M582 71 L717 59 L720 66 L718 181 L584 183 Z',
    labelPosition: { x: 65, y: 12, side: 'top' },
  },
};
