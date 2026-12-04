import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root = new URL('../../', import.meta.url);
const apiRequire = createRequire(new URL('artifacts/api-server/package.json', root));
const { build } = apiRequire('esbuild');
const output = fileURLToPath(new URL('generated-artifacts/skrewball-deck/story-check.cjs', root));

await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('artifacts/player-one-portfolio/', root)),
    loader: 'tsx',
    contents: `
      import { strict as assert } from 'node:assert';
      import React from 'react';
      import { renderToStaticMarkup } from 'react-dom/server';
      import { DetailPanel } from './src/components/DetailPanel';
      import { skrewballCase } from './src/data/skrewball-case';
      import { projects, primaryObjects } from './src/data/portfolio';
      const noop = () => {};
      const props = {
        panelRef: { current: null }, closeRef: { current: null },
        sound: false, soundMessage: '', lampOn: true,
        onClose: noop, onToggleSound: noop, onFilmPlay: noop,
        onOpenProject: noop, onOpenWork: noop, onOpenResume: noop, onOpenAbout: noop,
      };
      const render = (panel) => renderToStaticMarkup(<DetailPanel {...props} panel={panel} />);
      const readText = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').toLowerCase();
      for (const kind of ['work', 'projects']) {
        const html = render({kind, title: kind === 'work' ? 'The Work' : 'Projects'});
        assert(html.includes('>The Work</h2>'), kind + ': curated index title');
        assert(!html.includes('<video'), kind + ': no film embedded in directory');
        assert(!html.includes('skrewball-bingo-loco-deck.pdf'), kind + ': no case study embedded in directory');
        for (const project of projects) assert(html.replaceAll('&amp;', '&').includes(project.name), kind + ': project retained: ' + project.name);
        assert(html.includes('IP &amp; Pitches'), kind + ': distinct pitch group');
        console.log('PASS ' + kind + ': concise numbered directory with existing work and pitches');
      }
      for (const project of projects) {
        const html = render({kind:'project', title:project.name, project:project.name, subtitle:project.category});
        const text = readText(html);
        assert(text.indexOf('the plan') >= 0, project.name + ': original plan chapter');
        if (project.group === 'pitch') {
          assert(!html.includes('id="chapter-execution"'), project.name + ': no empty execution chapter on a pitch');
        } else {
          assert(text.indexOf('the execution') > text.indexOf('the plan'), project.name + ': two chapters in order');
        }
        assert(!html.includes('Detail pending') && !html.includes('case-fields'), project.name + ': no empty field table');
        if (project.name === skrewballCase.title) {
          assert(html.indexOf('skrewball-bingo-loco-deck.pdf') < html.indexOf('data-testid="video-television-film"'));
          assert.equal((html.match(/<img /g) ?? []).length, 1, 'One document cover, not a carousel');
          assert.equal((html.match(/<video /g) ?? []).length, 1, 'One real activation film');
          assert(html.includes('skrewball-bingo-loco-slide-01.webp'));
          assert(html.includes('skrewball-activation.mp4'));
          assert(html.includes('Explore the Original Plan'));
          assert(!html.includes('button-skrewball-next') && !html.includes('Continue to activation film'));
          assert(!html.includes('autoPlay') && !html.includes('autoplay'));
          assert(html.includes('controls=""') && html.includes('preload="metadata"'));
          assert(html.toLowerCase().includes('playsinline'));
          assert(html.includes('Pernod Ricard'));
        } else {
          assert(!html.includes('<video'), project.name + ': no invented execution film');
        }
        if (project.name === 'CINE IT!') {
          assert(text.includes('pitch phase') && text.includes('not yet produced'));
          assert(html.includes('cine-it-2027-executive-pitch.pdf'));
          assert(html.includes('cine-it-2027-cover.webp'));
          assert.equal((html.match(/<img /g) ?? []).length, 1, 'CINE IT! uses one real title-page preview');
          assert(text.includes('23 pages') && text.includes('88 mb'));
          assert(html.indexOf('proposed touring Sunday matinee') < html.indexOf('data-testid="link-cine-it-pdf"'), 'Describe the concept before the primary deck link');
          assert(html.indexOf('talent and partnerships are proposed, not confirmed') < html.indexOf('data-testid="link-cine-it-pdf"'));
          assert(!html.includes('<iframe'), 'No embedded PDF carousel');
          assert(html.includes('https://replit.com/t/locomotive-workspace/repls/CINE-IT-2027-Executive-Pitch'));
          assert(text.includes('may require sign-in'));
        }
        if (project.name === 'Bingo Loco × IRL') {
          assert(text.includes('90-minute pre-show') && text.includes('source link awaiting confirmation'));
          assert(!text.includes('not yet produced'), 'Missing execution assets do not prove an unproduced show');
          assert(!html.includes('CINE-IT-2027-Executive-Pitch') && !html.includes('cine-it-2027-executive-pitch.replit.app'));
        }
        if (project.name === 'R&B & Salsa with Fe') {
          assert(html.includes('rnb-salsa-with-fe-sponsorship-deck.pdf'));
          assert(html.includes('rnb-salsa-with-fe-cover.webp'));
          assert.equal((html.match(/<img /g) ?? []).length, 1);
          assert(text.includes('10 pages') && text.includes('39.5 mb'));
          assert(text.includes('sponsorship proposal') && text.includes('subject to confirmation'));
          assert(!html.includes('not been added yet'));
          assert(html.includes('data-testid="button-back-portfolio"') && html.includes('data-testid="button-back-master"'));
          assert(html.includes('aria-label="Go back to portfolio"'));
        }
      }
      console.log('PASS project pages: real evidence retains Execution; pitch-only pages omit it; CINE IT! has its PDF, title page and description');
      assert.equal(skrewballCase.slides.length, 8);
      assert(primaryObjects.length === 5, 'Preserve exactly five primary destinations');
      assert(projects.some((project) => project.name === skrewballCase.title));
      assert(projects.some((project) => project.name === 'Bingo Loco'), 'Preserve the broader touring project');
      assert(render({kind:'process', title:'The Process'}).includes('button-process-skrewball-treatment'));
      assert(render({kind:'projects', title:'Projects'}).includes(skrewballCase.title));
      console.log('PASS original eight-page source, Process entry point, broader touring project, and five primary chapters preserved');
    `,
  },
  outfile: output,
  platform: 'node',
  format: 'cjs',
  jsx: 'automatic',
  bundle: true,
  alias: { '@': fileURLToPath(new URL('artifacts/player-one-portfolio/src', root)) },
  loader: { '.css': 'empty' },
  define: { 'import.meta.env.BASE_URL': '"/"' },
  logLevel: 'silent',
});
process.stdout.write(execFileSync(process.execPath, [output], { encoding: 'utf8' }));
