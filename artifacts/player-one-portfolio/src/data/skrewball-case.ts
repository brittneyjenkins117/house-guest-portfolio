const mediaBase = `${import.meta.env.BASE_URL}api/storage/public-objects/`;

export const skrewballCase = {
  title: 'Skrewball × Bingo Loco',
  client: 'Pernod Ricard',
  role: 'Presented by Brittney Jenkins · Global Creative Director',
  deck: `${mediaBase}skrewball-bingo-loco-deck.pdf`,
  slides: [
    {
      title: 'Sponsorship package',
      caption: 'The Skrewball × Bingo Loco sponsorship package: a brand partnership built around the show.',
    },
    {
      title: 'Pre-show',
      caption: 'In the 90 minutes before the show, a bar cart and backpack-shot puppeteer activation warm up the room. The proposed crowd call: “A round of Skrews for the Krews.”',
    },
    {
      title: 'Skrewball Challenge',
      caption: 'A host-led call-and-response brings the brand into the room: “You’ve got 1 shot!” The crowd answers, “#SkrewItLetsDoIt!”',
    },
    {
      title: 'Social media',
      caption: 'Prize giveaways are announced throughout the night, directing guests to @SkrewballWhiskey, @Bingo.Loco and @Host.',
    },
    {
      title: 'Number call outs',
      caption: 'A 1–90 number generator creates moments for brand-related callouts: 18 for brand story, 21 for legal drinking age, and 35 for ABV.',
    },
    {
      title: 'Give it a shot',
      caption: 'A final challenge before Rave Round: the proposal has the host invite a contestant to take a shot at the challenge, with the room receiving shots and merch whether they win or miss. Song reference: “Peanut Butter Jelly Time” by The Buckwheat Boys.',
    },
    {
      title: 'Hero moment',
      caption: 'A bottle-service parade, marquee signage and shot trays turn the brand into a room-wide visual moment. Song reference: “The Choice Is Yours” by Black Sheep.',
    },
    {
      title: 'Rave Round',
      caption: 'The Rave Round closes the proposed show flow as a high-energy visual finale for Skrewball.',
    },
  ],
} as const;
