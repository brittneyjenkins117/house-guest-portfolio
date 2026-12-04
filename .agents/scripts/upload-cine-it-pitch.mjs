import { fileURLToPath } from 'node:url';
import { findPublicAsset } from '../../artifacts/api-server/src/lib/publicAssets.ts';

const root = new URL('../../', import.meta.url);
const [source = 'attached_assets/CINE-IT----2027-Executive-Pitch_1796272499229.pdf', folder = 'cine-it-pitch', stem = 'cine-it-2027', deckName = 'cine-it-2027-executive-pitch.pdf'] = process.argv.slice(2);
const reference = await findPublicAsset('skrewball-activation-poster.jpg');
if (!reference) throw new Error('Existing portfolio asset storage could not be located.');
const prefix = reference.name.slice(0, reference.name.lastIndexOf('/') + 1);
const assets = [
  { source, name: deckName, contentType: 'application/pdf' },
  { source: `generated-artifacts/${folder}/${stem}-cover.webp`, name: `${stem}-cover.webp`, contentType: 'image/webp' },
];
for (const asset of assets) {
  await reference.bucket.upload(fileURLToPath(new URL(asset.source, root)), {
    destination: `${prefix}${asset.name}`,
    metadata: { contentType: asset.contentType, cacheControl: 'public, max-age=3600' },
  });
  console.log(`Stored ${asset.name}`);
}
