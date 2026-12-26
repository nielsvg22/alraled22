import { getContent, setContent } from './contentRepo';
import { LEGAL_RETURNS } from '../seed/legalReturns';
import { LEGAL_COMPLAINTS } from '../seed/legalComplaints';

// Eenmalig herstel van pagina's waarvan de inhoud door een open importroute is overschreven met alleen de paginatitel.
// Een pagina wordt alleen hersteld als ze nog precies de overschreven inhoud heeft; tekst die ondertussen weer is ingevuld blijft ongemoeid.
// Foto's: de oorspronkelijke bestanden staan nog in /uploads en worden opnieuw gekoppeld. Waar de oorspronkelijke tekst niet bekend is,
// valt de website terug op de standaardteksten in de code. De foto-keuzes zijn te wijzigen in het CRM (Pagina Inhoud).
const FLAG = 'restore_overwritten_v1';
const U = (f: string) => `/uploads/${f}`;
const IMG = {
  hero: U('4a4fd395-3b49-4985-b80c-bfc0614d4d36.png'),
  aboutHero: U('e4a72068-24be-4521-a134-f9bb861bc7dd.png'),
  intro: U('61d72ba0-4fd3-482e-8fd7-f17c07f9273d.png'),
  process: U('85676d44-ae81-4192-8d15-d056dbd18398.png'),
  wholesale: U('6117229b-6aa0-46dc-b134-0e8a0ab1e1c9.png'),
  vans: U('77e40c70-f2c4-42c2-8319-7fc8727f7d8d.jpg'),
  strips: U('bd1c05ba-db15-4195-9da5-95f75ee43a99.png'),
  lift: U('89ec0c7f-b8e5-4cfc-bec1-10f9d9f87aad.jpg'),
};

const HOME = {
  hero: {
    title: 'ALRA LED Solutions.',
    titlePrefix: 'Verlichting voor',
    subtitle: 'Specialist in professionele LED-verlichting voor bedrijfswagens, bouwplaatsen en werkplaatsen. Kwaliteit, certificering en snelle levering uit eigen voorraad.',
    backgroundImage: IMG.hero,
    primaryButtonText: 'Bekijk producten',
    secondaryButtonText: 'Over ons',
    typewriterWords: ['bedrijfswagens.', 'bouwplaatsen.', 'werkplaatsen.', 'professionals.'],
  },
  introduction: { badge: 'Duurzame Toekomst', marqueeText: 'LED SPECIALISTS' },
  introSection: {
    badge: 'Over ALRA LED',
    heading: 'Professionele LED-oplossingen voor de moderne werkplek',
    description: '<p><strong>De juiste LED-oplossing voor elke situatie</strong></p><p>ALRA LED Solutions is er voor de bouw- en technische groothandel én voor de technische eindgebruiker. Als gespecialiseerde groothandel en webshop in hoogwaardige werk- en veiligheidsverlichting leveren we een breed assortiment, maar maatwerk is onze absolute kracht. Wij zijn niet alleen leverancier, maar ook bedenker en maker.</p><p><strong>Direct uit voorraad: </strong>Een compleet assortiment gecertificeerde LED-verlichting, eenvoudig en snel te bestellen via onze webshop.</p>',
    linkText: 'Meer over ons',
    deliveryTitle: 'Direct leverbaar uit voorraad',
    deliverySubtitle: 'Snelle levering in heel Nederland en België',
    usps: ['Specialist in professionele LED-oplossingen', 'Persoonlijk advies en meedenken in oplossingen', 'Betrouwbare, gecertificeerde producten', 'Voor zakelijke en professionele toepassingen'],
    image: IMG.intro,
  },
  specializations: [
    { title: 'Bedrijfswagenverlichting', desc: 'Optimale LED-werkverlichting voor uw bestelwagen, truck of bedrijfsvoertuig. Meer veiligheid, minder verbruik.', image: IMG.vans },
    { title: 'LED Bouwlichtslangen', desc: 'Robuuste en krachtige LED-verlichting speciaal ontworpen voor gebruik op de bouwplaats.', image: IMG.strips },
    { title: 'LED Hefbrugverlichting', desc: 'Perfecte lichtopbrengst onder het voertuig voor een veilige en efficiënte werkplaatsomgeving.', image: IMG.lift },
  ],
  stats: [{ value: 12.5, label: 'Jaar actief', suffix: '' }, { value: 225, label: 'Aangesloten Partners', suffix: '+' }],
  highlights: {
    title: '',
    subtitle: '',
    items: [{
      title: 'Groothandel LED-verlichting voor professionals',
      description: '<p><strong>Professionele LED-verlichting voor uw assortiment</strong></p><p>Wilt u het assortiment van uw groothandel uitbreiden met professionele werk- en veiligheidsverlichting? ALRA LED Solutions werkt samen met bouw- en technische groothandels, automotive leveranciers en andere verkooppartners.</p><p>Van bedrijfswagenverlichting en bouwlichtslangen tot hefbrugverlichting en draagbare werklampen: wij denken graag mee over producten die aansluiten op de werkzaamheden van uw klanten.</p><p>Als groothandelspartner profiteert u van scherpe zakelijke inkoopcondities, levering uit eigen voorraad en persoonlijk advies. Daarnaast ondersteunen wij u met technische productinformatie, zodat uw klanten goed kunnen worden geadviseerd.</p><p>Interesse in een samenwerking? Neem contact met ons op en bespreek de mogelijkheden om ALRA-producten aan uw assortiment toe te voegen.</p>',
      image: IMG.wholesale,
      features: [],
      link: '',
      linkText: '',
    }],
  },
  process: {
    title: 'Onze werkwijze',
    description: '<p>De kracht van ALRA Led Solutions is oplossingsgericht werken in nauw overleg met de opdrachtgever. U als opdrachtgever heeft een probleem op het gebied van verlichting. Wij als deskundigen helpen u graag mee om tot een oplossing te komen.</p><p>ALRA Led Solutions heeft gedreven en deskundige engineers, die uw vraagstuk feilloos vertalen naar een innovatief, op maat gemaakt verlichtingsproduct. Van het allereerste idee en het technisch ontwerpen van het concept, tot aan de uiteindelijke productie en assemblage: wij hebben het hele proces in de vingers.</p><p>Of u nu op zoek bent naar specifieke werkverlichting, betrouwbare veiligheidsverlichting of een volledig nieuwe LED-toepassing die nog niet bestaat: wij engineeren en produceren de perfecte oplossing die naadloos aansluit op uw technische eisen en de zwaarste praktijkomstandigheden.</p>',
    buttonText: 'Leer onze methode',
    image: IMG.process,
    steps: [
      { title: 'Idee', description: 'We brengen ideeën tot leven. Dat is zowel ons doel als onze visie, en daarom doen we er alles aan om van uw idee werkelijkheid te maken.' },
      { title: 'Ontwerp', description: 'Het ontwerpproces bestaat uit verschillende fasen, van de eerste schets tot 2D- en 3D-modellen, en van sample tot eindproduct.' },
      { title: 'Kwaliteit', description: 'Hoogwaardige kwaliteit is waar ALRA voor staat. Wij verkopen uitsluitend LED-producten met certificeringen.' },
      { title: 'Tevredenheid', description: 'Uw mening en tevredenheid zijn gedurende het hele proces van belang: van het eerste contact tot het afgeleverde product.' },
    ],
  },
  testimonials: { eyebrow: 'Wat onze klanten zeggen', title: 'Ervaringen' },
  dealersCta: { title: 'Waar te koop?', subtitle: 'Vind een verkooppunt bij jou in de buurt.', buttonText: 'Bekijk verkooppunten' },
  cta: {
    title: 'Ben je benieuwd wat wij voor je kunnen betekenen?',
    subtitle: 'Loopt u in het werkveld tegen een probleem aan? Wij komen graag bij u langs om samen tot een oplossing te komen.',
    primaryButton: 'Naar de Webshop',
    secondaryButton: 'Neem Contact Op',
  },
};

const PENDING = (title: string) => ({ title, content: '<p>Deze pagina wordt bijgewerkt. Heeft u vragen? Neem contact met ons op via <a href="mailto:info@alra-led.nl">info@alra-led.nl</a> of 085 0021 606.</p>' });

// [sleutel, controle: is dit nog de overschreven inhoud?, nieuwe inhoud]
const PLAN: [string, (c: any) => boolean, () => object][] = [
  ['home', (c) => c?.hero?.subtitle === 'ALRA LED Solutions | Professionele LED-verlichting', () => HOME],
  ['about', (c) => c?.description === 'Over ons | ALRA LED Solutions', () => ({ image: IMG.aboutHero, introImage: IMG.intro })],
  ['contact', (c) => c?.description === 'Contact | ALRA LED Solutions', () => ({})],
  ['legal_terms', (c) => c?.content === 'Algemene voorwaarden | ALRA LED Solutions', () => PENDING('Algemene voorwaarden')],
  ['legal_privacy', (c) => c?.content === 'Privacybeleid | ALRA LED Solutions', () => PENDING('Privacybeleid')],
  ['legal_returns', (c) => c?.content === 'Retourbeleid en garantie | ALRA LED Solutions', () => LEGAL_RETURNS],
  ['legal_complaints', (c) => c?.content === 'Klachten en retouren | ALRA LED Solutions', () => LEGAL_COMPLAINTS],
];

export async function restoreOverwrittenContent(): Promise<void> {
  try {
    if (await getContent(FLAG)) return;
    const done: string[] = []; const skipped: string[] = [];
    for (const [key, isOverwritten, build] of PLAN) {
      const current = await getContent(key);
      if (current && isOverwritten(current)) { await setContent(key, build()); done.push(key); } else skipped.push(key);
    }
    await setContent(FLAG, { done: true, restored: done, skipped, at: new Date().toISOString() });
    console.log(`[restore] hersteld: ${done.join(', ') || '-'} | ongemoeid: ${skipped.join(', ') || '-'}`);
  } catch (e: any) {
    console.error('[restore] herstel mislukt:', e?.message);
  }
}
