import { fileURLToPath } from 'node:url';
import { findPublicAsset } from '../../artifacts/api-server/src/lib/publicAssets.ts';

const root = new URL('../../', import.meta.url);
const reference = await findPublicAsset('skrewball-activation-poster.jpg');
if (!reference) throw new Error('The existing activation poster could not be located in public asset storage.');
const prefix = reference.name.slice(0, reference.name.lastIndexOf('/') + 1);
const assets = [
  {
    source: 'attached_assets/SKREWBALL_x_Bingo_Loco_(2)_1796251387752.pdf',
    name: 'skrewball-bingo-loco-deck.pdf',
    contentType: 'application/pdf',
  },
  ...Array.from({ length: 8 }, (_, i) => {
    const name = `skrewball-bingo-loco-slide-${String(i + 1).padStart(2, '0')}.webp`;
    return { source: `generated-artifacts/skrewball-deck/${name}`, name, contentType: 'image/webp' };
  }),
];
for (const asset of assets) {
  await reference.bucket.upload(fileURLToPath(new URL(asset.source, root)), {
    destination: `${prefix}${asset.name}`,
    metadata: { contentType: asset.contentType, cacheControl: 'public, max-age=3600' },
  });
  console.log(`Stored ${asset.name}`);
}
