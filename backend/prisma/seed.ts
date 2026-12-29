/* eslint-disable @typescript-eslint/no-explicit-any */
import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

// Seeds the admin user, global settings, the six pages and the demo réalisations,
// trilingual (FR is the site default; EN + AR drafted for review).
// Re-running resets page/section CONTENT and the demo projects, but preserves the
// admin password, submissions and media. See docs/CONTENT-MODEL.md.
//
// ⚠ Everything TS2I has not confirmed — phone, e-mail, exact address, opening
// hours, sectors, every réalisation and its specs — is DEMO content. The list of
// what to validate with the client lives in docs/STATE.md → "Owed".

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

/** LocalizedString helper — argument order is (en, fr, ar) everywhere in the repo. */
const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/** Every "request a quote" call-to-action lands on the contact page's form. */
const QUOTE = '/contact#devis';
const PHONE_HREF = 'tel:+21600000000';

// Placeholder photography (Wikimedia Commons, CC licences) in
// frontend/public/assets/images — per-file attribution in CREDITS.md there.
const I = (name: string) => `/assets/images/${name}.webp`;
const IMG = {
  laser: I('laser-co2-cutter'),
  engraved: I('laser-engraved-wood'),
  acrylic: I('laser-cut-acrylic'),
  millClose: I('cnc-milling-closeup'),
  spindle: I('cnc-spindle-coolant'),
  part: I('cnc-machining-part'),
  cncStation: I('cnc-control-station'),
  weldArc: I('welding-arc'),
  weldSparks: I('welding-sparks'),
  operator: I('production-machine-operator'),
  chuck: I('lathe-chuck'),
  repair: I('technician-repair'),
  panel: I('control-panel-buttons'),
  floor: I('workshop-floor'),
  shopLine: I('machine-shop-line'),
  shopCnc: I('machine-shop-cnc'),
  special: I('special-machine-guarded'),
  robotLine: I('robot-welding-line'),
  robotCell: I('robot-cell'),
  packaging: I('packaging-conveyor'),
  rollers: I('roller-conveyor'),
};

// ── Shared content ───────────────────────────────────────────

const PROCESS_STEPS = [
  {
    title: L('Specification', 'Cahier des charges', 'دفتر الشروط'),
    text: L(
      'We study your need, your production constraints and your budget — even from a rough brief.',
      'Nous analysons votre besoin, vos contraintes de production et votre budget — même à partir d\'un cahier des charges incomplet.',
      'ندرس حاجتكم وقيود إنتاجكم وميزانيتكم — حتى انطلاقًا من دفتر شروط غير مكتمل.',
    ),
  },
  {
    title: L('Design', 'Étude & conception', 'الدراسة والتصميم'),
    text: L(
      '3D design, component selection and a detailed quote. You approve before anything is built.',
      'Conception 3D, choix des composants et chiffrage détaillé. Vous validez avant toute fabrication.',
      'تصميم ثلاثي الأبعاد واختيار المكوّنات وتسعير مفصّل. توافقون قبل أي تصنيع.',
    ),
  },
  {
    title: L('Fabrication', 'Fabrication', 'التصنيع'),
    text: L(
      'Welded frames, machining and mechanical assembly in our Ben Arous workshop.',
      'Mécano-soudure, usinage et assemblage mécanique dans notre atelier de Ben Arous.',
      'هياكل ملحومة وتشغيل ميكانيكي وتجميع في ورشتنا ببن عروس.',
    ),
  },
  {
    title: L('Automation', 'Automatisme', 'الأتمتة'),
    text: L(
      'Cabinet wiring, PLC and operator-panel programming, safety devices.',
      'Câblage de l\'armoire, programmation de l\'automate et de l\'interface opérateur, sécurités.',
      'تمديد الخزانة الكهربائية وبرمجة المتحكّم وواجهة المشغّل وأنظمة السلامة.',
    ),
  },
  {
    title: L('Commissioning', 'Mise en service', 'التشغيل'),
    text: L(
      'Workshop trials, then installation on your site and operator training.',
      'Essais en atelier, puis installation sur votre site et formation des opérateurs.',
      'تجارب في الورشة ثم التركيب في موقعكم وتكوين المشغّلين.',
    ),
  },
  {
    title: L('Follow-up', 'Suivi & maintenance', 'المتابعة والصيانة'),
    text: L(
      'We stay your contact for maintenance, spare parts and future upgrades.',
      'Nous restons votre interlocuteur pour la maintenance, les pièces et les évolutions.',
      'نبقى مخاطبكم للصيانة وقطع الغيار والتطويرات المستقبلية.',
    ),
  },
];

const MATERIALS = [
  {
    swatch: 'acrylic',
    material: L('Plexiglass (PMMA)', 'Plexiglass (PMMA)', 'بليكسيغلاس (PMMA)'),
    cut: L('Yes — flame-polished edges', 'Oui — chants polis flamme', 'نعم — حواف مصقولة'),
    engrave: L('Yes', 'Oui', 'نعم'),
    uses: L('Signage, displays, machine guards', 'Signalétique, présentoirs, protections machines', 'لافتات، عارضات، حواجز حماية للآلات'),
  },
  {
    swatch: 'wood',
    material: L('Wood & plywood', 'Bois & contreplaqué', 'خشب وخشب رقائقي'),
    cut: L('Up to 5 mm', 'Jusqu\'à 5 mm', 'حتى 5 مم'),
    engrave: L('Yes', 'Oui', 'نعم'),
    uses: L('Boxes, models, decoration', 'Coffrets, maquettes, décoration', 'علب، مجسّمات، ديكور'),
  },
  {
    swatch: 'mdf',
    material: L('MDF', 'MDF', 'MDF'),
    cut: L('Up to 5 mm', 'Jusqu\'à 5 mm', 'حتى 5 مم'),
    engrave: L('Yes', 'Oui', 'نعم'),
    uses: L('Jigs, POS displays, packaging', 'Gabarits, PLV, packaging', 'قوالب، وسائل عرض، تغليف'),
  },
  {
    swatch: 'textile',
    material: L('Fabrics & textiles', 'Tissus & textiles', 'أقمشة ومنسوجات'),
    cut: L('Yes — sealed edges', 'Oui — bords cautérisés', 'نعم — حواف ملحومة'),
    engrave: L('Marking', 'Marquage', 'وسم'),
    uses: L('Pattern pieces, badges, garments', 'Patronage, écussons, confection', 'قطع الباترون، شارات، ملابس'),
  },
  {
    swatch: 'plastic',
    material: L('Technical plastics', 'Plastiques techniques', 'بلاستيك تقني'),
    cut: L('Depending on grade', 'Selon la matière', 'حسب نوع المادة'),
    engrave: L('Depending on grade', 'Selon la matière', 'حسب نوع المادة'),
    uses: L('Gaskets, spacers, technical parts', 'Joints, entretoises, pièces techniques', 'حشوات، فواصل، قطع تقنية'),
  },
];

const MATERIALS_NOTE = L(
  'For everyone\'s safety we do not laser-cut PVC: it releases chlorine gas. Not sure about your material? Send us a sample.',
  'Pour la sécurité de tous, nous ne découpons pas le PVC au laser : il dégage du chlore. Un doute sur votre matière ? Envoyez-nous un échantillon.',
  'حفاظًا على سلامة الجميع لا نقصّ مادة PVC بالليزر لأنها تطلق غاز الكلور. هل لديكم شكّ في المادة؟ أرسلوا لنا عيّنة.',
);

const SECTORS = [
  { icon: 'car', name: L('Automotive & wiring', 'Automobile & câblage', 'السيارات والكوابل') },
  { icon: 'textile', name: L('Textile & garments', 'Textile & confection', 'النسيج والملابس') },
  { icon: 'food', name: L('Food processing', 'Agroalimentaire', 'الصناعات الغذائية') },
  { icon: 'flask', name: L('Plastics', 'Plasturgie', 'صناعة البلاستيك') },
  { icon: 'box', name: L('Packaging', 'Emballage & conditionnement', 'التعبئة والتغليف') },
  { icon: 'sign', name: L('Signage & retail', 'Signalétique & PLV', 'اللافتات ووسائل العرض') },
];

const CTA_DEFAULT = {
  title: L('Have a specification?', 'Vous avez un cahier des charges ?', 'هل لديكم دفتر شروط؟'),
  text: L(
    'Send it to us, even unfinished. We call you back to talk it through and price your project.',
    'Envoyez-le nous, même incomplet. Nous vous rappelons pour en parler et chiffrer votre projet.',
    'أرسلوه إلينا ولو كان غير مكتمل. نعاود الاتصال بكم لمناقشته وتسعير مشروعكم.',
  ),
  ctaLabel: L('Request a quote', 'Demander un devis', 'اطلب عرض سعر'),
  ctaHref: QUOTE,
  secondaryLabel: L('Call the workshop', 'Appeler l\'atelier', 'اتصل بالورشة'),
  secondaryHref: PHONE_HREF,
};

// ── Helpers ──────────────────────────────────────────────────

async function upsertSetting(key: string, value: any) {
  await prisma.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

const seo = (title: any, description: any, ogImage = '') => ({
  title,
  description,
  ogImage,
});

async function seedPage(
  slug: string,
  title: any,
  seoData: any,
  order: number,
  sections: { type: string; content: any; isVisible?: boolean }[],
) {
  const page = await prisma.page.upsert({
    where: { slug },
    update: { title, seo: seoData, order, status: 'PUBLISHED' },
    create: { slug, title, seo: seoData, order, status: 'PUBLISHED' },
  });
  await prisma.section.deleteMany({ where: { pageId: page.id } });
  await prisma.section.createMany({
    data: sections.map((s, i) => ({
      pageId: page.id,
      type: s.type,
      order: i,
      isVisible: s.isVisible ?? true,
      content: s.content,
    })),
  });
  return page;
}

const spec = (label: any, value: any) => ({ label, value });
const shot = (image: string, caption: any) => ({ image, caption });

// ── Demo réalisations ────────────────────────────────────────

const PROJECTS: any[] = [
  {
    slug: 'convoyeur-rouleaux-motorise',
    category: 'machine',
    featured: true,
    year: 2025,
    title: L('Motorised roller conveyor for a packing line', 'Convoyeur à rouleaux motorisé pour ligne de conditionnement', 'ناقل بكرات آلي لخط تعبئة'),
    sector: L('Packaging & logistics', 'Emballage & logistique', 'التغليف واللوجستيك'),
    summary: L(
      'A curved roller conveyor that links two packing stations and absorbs the line\'s throughput peaks.',
      'Un convoyeur à rouleaux avec courbe qui relie deux postes d\'emballage et absorbe les pics de cadence de la ligne.',
      'ناقل بكرات منحنٍ يربط بين محطّتي تغليف ويستوعب ذروات وتيرة الخط.',
    ),
    challenge: L(
      'Cartons were carried by hand between the filling and the strapping stations, creating a bottleneck at every shift change.',
      'Les cartons étaient portés à la main entre le poste de remplissage et le cerclage, ce qui créait un goulot d\'étranglement à chaque changement d\'équipe.',
      'كانت الصناديق تُنقل يدويًا بين محطّة التعبئة ومحطّة التحزيم، ممّا خلق اختناقًا عند كل تغيير للفريق.',
    ),
    solution: L(
      'We designed a motorised roller conveyor with a 90° curve and accumulation zones, driven by variable-speed gear motors and controlled by a compact PLC. Photoelectric sensors stop each zone when the next one is full.',
      'Nous avons conçu un convoyeur à rouleaux motorisés avec courbe à 90° et zones d\'accumulation, entraîné par des motoréducteurs à vitesse variable et piloté par un automate compact. Des cellules photoélectriques arrêtent chaque zone quand la suivante est pleine.',
      'صمّمنا ناقلًا ببكرات آلية مع منعطف بزاوية 90° ومناطق تجميع، يعمل بمحرّكات مخفّضة متغيّرة السرعة ويتحكّم فيه متحكّم منطقي مدمج. توقف خلايا كهروضوئية كل منطقة عندما تمتلئ المنطقة التالية.',
    ),
    specs: [
      spec(L('Length', 'Longueur', 'الطول'), L('12 m incl. 90° curve', '12 m dont courbe 90°', '12 م منها منعطف 90°')),
      spec(L('Load', 'Charge', 'الحمولة'), L('Up to 30 kg per carton', 'Jusqu\'à 30 kg par carton', 'حتى 30 كغ للصندوق')),
      spec(L('Drive', 'Entraînement', 'الدفع'), L('Gear motors + VFD', 'Motoréducteurs + variateurs', 'محرّكات مخفّضة + مغيّرات سرعة')),
      spec(L('Control', 'Commande', 'التحكّم'), L('Compact PLC, zone sensors', 'Automate compact, cellules par zone', 'متحكّم مدمج، حسّاسات لكل منطقة')),
    ],
    coverImage: IMG.rollers,
    gallery: [
      shot(IMG.packaging, L('Packing station', 'Poste d\'emballage', 'محطّة التغليف')),
      shot(IMG.weldSparks, L('Frame welding', 'Soudure du châssis', 'لحام الهيكل')),
    ],
  },
  {
    slug: 'armoire-commande-automate',
    category: 'automation',
    featured: true,
    year: 2025,
    title: L('Control cabinet and PLC for a production line', 'Armoire de commande et automate pour ligne de production', 'خزانة تحكّم ومتحكّم منطقي لخط إنتاج'),
    sector: L('Plastics', 'Plasturgie', 'صناعة البلاستيك'),
    summary: L(
      'A new control cabinet, PLC program and touch-screen operator panel for a line that ran on relays.',
      'Une nouvelle armoire, un programme automate et un écran tactile opérateur pour une ligne qui tournait encore sur relais.',
      'خزانة جديدة وبرنامج متحكّم وشاشة لمس للمشغّل لخطّ كان لا يزال يعمل بالمرحّلات.',
    ),
    challenge: L(
      'Relay logic made every fault a long hunt, and no drawing of the existing wiring had survived.',
      'La logique à relais transformait chaque panne en longue recherche, et aucun schéma du câblage existant n\'avait été conservé.',
      'كان منطق المرحّلات يحوّل كل عطل إلى بحث طويل، ولم يبقَ أي مخطّط للأسلاك الموجودة.',
    ),
    solution: L(
      'We surveyed the line, drew complete electrical diagrams, then built and wired a new cabinet around a modular PLC. The operator panel shows each fault in plain language, and the documentation was handed over with the source code.',
      'Nous avons relevé la ligne, établi des schémas électriques complets, puis construit et câblé une armoire neuve autour d\'un automate modulaire. L\'écran opérateur affiche chaque défaut en clair, et la documentation a été remise avec le programme source.',
      'قمنا بمعاينة الخط ورسم مخطّطات كهربائية كاملة، ثم صنعنا وجهّزنا خزانة جديدة حول متحكّم منطقي معياري. تعرض شاشة المشغّل كل عطل بلغة واضحة، وسُلّمت الوثائق مع البرنامج المصدري.',
    ),
    specs: [
      spec(L('Controller', 'Automate', 'المتحكّم'), L('Modular PLC', 'API modulaire', 'متحكّم منطقي معياري')),
      spec(L('Operator panel', 'Interface', 'واجهة التشغيل'), L('10" touch screen', 'Écran tactile 10"', 'شاشة لمس 10 بوصات')),
      spec(L('I/O', 'Entrées / sorties', 'المداخل/المخارج'), L('64 points', '64 points', '64 نقطة')),
      spec(L('Delivered', 'Livrables', 'التسليمات'), L('Diagrams + source code', 'Schémas + programme source', 'مخطّطات + البرنامج المصدري')),
    ],
    coverImage: I('control-panel-buttons'),
    gallery: [shot(IMG.cncStation, L('Commissioning', 'Mise en service', 'التشغيل'))],
  },
  {
    slug: 'signaletique-plexiglass',
    category: 'laser',
    featured: true,
    year: 2026,
    title: L('Cut and engraved plexiglass signage', 'Signalétique en plexiglass découpé et gravé', 'لافتات من البليكسيغلاس مقصوصة ومنقوشة'),
    sector: L('Signage & retail', 'Signalétique & PLV', 'اللافتات ووسائل العرض'),
    summary: L(
      'A run of door plates and display stands, laser-cut and engraved from transparent PMMA.',
      'Une série de plaques de porte et de présentoirs découpés et gravés au laser dans du PMMA transparent.',
      'سلسلة من لوحات الأبواب وحوامل العرض مقصوصة ومنقوشة بالليزر من PMMA شفاف.',
    ),
    challenge: L(
      'The client needed identical pieces with clean, polished edges and fine engraved text, delivered in one week.',
      'Le client voulait des pièces identiques, aux chants nets et polis, avec un texte gravé fin, livrées en une semaine.',
      'احتاج العميل إلى قطع متطابقة بحواف نظيفة ومصقولة ونص منقوش دقيق، تُسلَّم خلال أسبوع.',
    ),
    solution: L(
      'We redrew the client\'s artwork as cutting files, tuned power and speed on offcuts, then cut and engraved the series in a single pass per sheet.',
      'Nous avons redessiné la maquette du client en fichiers de découpe, réglé puissance et vitesse sur des chutes, puis découpé et gravé la série en un seul passage par plaque.',
      'أعدنا رسم تصميم العميل كملفّات قصّ، وضبطنا القدرة والسرعة على بقايا المادة، ثم قصصنا ونقشنا السلسلة بمرور واحد لكل لوح.',
    ),
    specs: [
      spec(L('Material', 'Matière', 'المادة'), L('Clear PMMA', 'PMMA transparent', 'PMMA شفاف')),
      spec(L('Process', 'Procédé', 'الطريقة'), L('Cut + engrave', 'Découpe + gravure', 'قصّ + نقش')),
      spec(L('Quantity', 'Quantité', 'الكمية'), L('120 pieces', '120 pièces', '120 قطعة')),
      spec(L('Lead time', 'Délai', 'الأجل'), L('5 working days', '5 jours ouvrés', '5 أيام عمل')),
    ],
    coverImage: IMG.acrylic,
    gallery: [shot(IMG.laser, L('Our CO₂ laser', 'Notre laser CO₂', 'ليزر CO₂ لدينا'))],
  },
  {
    slug: 'remise-en-etat-tour',
    category: 'maintenance',
    featured: true,
    year: 2025,
    title: L('Overhaul of a conventional lathe', 'Remise en état d\'un tour conventionnel', 'تجديد مخرطة تقليدية'),
    sector: L('Mechanical engineering', 'Mécanique générale', 'الميكانيك العامة'),
    summary: L(
      'A complete overhaul that gave a production lathe back its precision — for a fraction of a new machine.',
      'Une remise en état complète qui a rendu sa précision à un tour de production — pour une fraction du prix d\'une machine neuve.',
      'تجديد كامل أعاد إلى مخرطة إنتاج دقّتها — بجزء بسيط من سعر آلة جديدة.',
    ),
    challenge: L(
      'Vibration, play in the spindle and an unreliable electrical panel were producing out-of-tolerance parts.',
      'Vibrations, jeu dans la broche et armoire électrique peu fiable : les pièces sortaient hors tolérance.',
      'اهتزازات وخلوص في عمود الدوران ولوحة كهربائية غير موثوقة: كانت القطع تخرج خارج التفاوتات المسموح بها.',
    ),
    solution: L(
      'Full strip-down, new spindle bearings and belts, re-scraped slides, and a new electrical cabinet with modern safety devices. The lathe was re-aligned and tested before being returned to production.',
      'Démontage complet, roulements de broche et courroies neufs, glissières reprises, et nouvelle armoire électrique avec sécurités modernes. Le tour a été réaligné et testé avant son retour en production.',
      'تفكيك كامل، ومحامل وسيور جديدة لعمود الدوران، وإعادة تأهيل المجاري، وخزانة كهربائية جديدة بأنظمة سلامة حديثة. أُعيدت معايرة المخرطة واختبارها قبل عودتها إلى الإنتاج.',
    ),
    specs: [
      spec(L('Scope', 'Périmètre', 'النطاق'), L('Mechanical + electrical', 'Mécanique + électrique', 'ميكانيكي + كهربائي')),
      spec(L('Parts', 'Pièces', 'القطع'), L('Bearings, belts, slides', 'Roulements, courroies, glissières', 'محامل، سيور، مجارٍ')),
      spec(L('Downtime', 'Arrêt machine', 'مدة التوقف'), L('3 weeks', '3 semaines', '3 أسابيع')),
    ],
    coverImage: IMG.chuck,
    gallery: [shot(IMG.repair, L('Strip-down', 'Démontage', 'التفكيك'))],
  },
  {
    slug: 'poste-assemblage-semi-automatique',
    category: 'machine',
    featured: false,
    year: 2024,
    title: L('Semi-automatic assembly station', 'Poste d\'assemblage semi-automatique', 'محطّة تجميع نصف آلية'),
    sector: L('Automotive & wiring', 'Automobile & câblage', 'السيارات والكوابل'),
    summary: L(
      'A guarded assembly station with pneumatic clamping and part-presence checks.',
      'Un poste d\'assemblage sécurisé avec bridage pneumatique et contrôle de présence des pièces.',
      'محطّة تجميع محمية بتثبيت هوائي والتحقّق من وجود القطع.',
    ),
    challenge: L(
      'Manual assembly gave inconsistent results and operators were exposed to pinch points.',
      'L\'assemblage manuel donnait des résultats irréguliers et exposait les opérateurs à des risques de pincement.',
      'كان التجميع اليدوي يعطي نتائج غير منتظمة ويعرّض المشغّلين لخطر الانحشار.',
    ),
    solution: L(
      'A welded frame with guarding, two-hand start, pneumatic clamps and sensors that refuse to cycle if a part is missing.',
      'Un bâti mécano-soudé avec carters, commande bimanuelle, brides pneumatiques et capteurs qui bloquent le cycle si une pièce manque.',
      'هيكل ملحوم مع واقيات وتشغيل باليدين ومثبّتات هوائية وحسّاسات تمنع الدورة عند غياب أي قطعة.',
    ),
    specs: [
      spec(L('Clamping', 'Bridage', 'التثبيت'), L('Pneumatic', 'Pneumatique', 'هوائي')),
      spec(L('Safety', 'Sécurité', 'السلامة'), L('Two-hand control, guarding', 'Bimanuelle, carters', 'تشغيل باليدين، واقيات')),
      spec(L('Checks', 'Contrôles', 'المراقبة'), L('Part presence sensors', 'Capteurs de présence', 'حسّاسات وجود القطع')),
    ],
    coverImage: IMG.special,
    gallery: [shot(IMG.operator, L('Operator at work', 'Opérateur au poste', 'المشغّل في محطّته'))],
  },
  {
    slug: 'bati-mecano-soude-banc-test',
    category: 'machine',
    featured: false,
    year: 2024,
    title: L('Welded frame for a test bench', 'Bâti mécano-soudé pour banc de test', 'هيكل ملحوم لمنصّة اختبار'),
    sector: L('Industrial equipment', 'Équipement industriel', 'المعدّات الصناعية'),
    summary: L(
      'A rigid steel frame, welded and machined to carry a test bench\'s instruments.',
      'Un bâti en acier rigide, soudé puis usiné pour porter l\'instrumentation d\'un banc de test.',
      'هيكل فولاذي صلب، ملحوم ثم مشغول ليحمل أجهزة منصّة اختبار.',
    ),
    challenge: L(
      'The bench needed a stable, vibration-free base with precise mounting faces.',
      'Le banc demandait une base stable, sans vibrations, avec des faces d\'appui précises.',
      'احتاجت المنصّة إلى قاعدة مستقرّة خالية من الاهتزاز بأسطح تثبيت دقيقة.',
    ),
    solution: L(
      'Steel sections welded on a jig, stress-relieved, then the mounting faces machined in one setup and the frame epoxy-painted.',
      'Profilés acier soudés sur gabarit, détensionnés, puis faces d\'appui usinées en une seule prise et peinture époxy.',
      'مقاطع فولاذية ملحومة على قالب، ثم إزالة الإجهادات وتشغيل أسطح التثبيت في تثبيت واحد وطلاء بالإيبوكسي.',
    ),
    specs: [
      spec(L('Material', 'Matière', 'المادة'), L('S235 steel', 'Acier S235', 'فولاذ S235')),
      spec(L('Size', 'Dimensions', 'الأبعاد'), L('2400 × 1200 × 900 mm', '2400 × 1200 × 900 mm', '2400 × 1200 × 900 مم')),
      spec(L('Finish', 'Finition', 'التشطيب'), L('Epoxy paint', 'Peinture époxy', 'طلاء إيبوكسي')),
    ],
    coverImage: IMG.weldArc,
    gallery: [shot(IMG.millClose, L('Machining the faces', 'Usinage des faces', 'تشغيل الأسطح'))],
  },
  {
    slug: 'coffrets-bois-graves',
    category: 'laser',
    featured: false,
    year: 2026,
    title: L('Engraved wooden gift boxes', 'Coffrets en bois gravés', 'علب هدايا خشبية منقوشة'),
    sector: L('Gifts & events', 'Cadeaux & événementiel', 'الهدايا والفعاليات'),
    summary: L(
      'Finger-jointed boxes cut from 5 mm plywood, each lid engraved with a custom pattern.',
      'Des coffrets à assemblage par tenons, découpés dans du contreplaqué 5 mm, chaque couvercle gravé d\'un motif personnalisé.',
      'علب بوصلات معشّقة مقصوصة من خشب رقائقي بسماكة 5 مم، ونُقش على كل غطاء نقش مخصّص.',
    ),
    challenge: L(
      'Boxes had to assemble without screws and the engraving had to stay crisp on every piece.',
      'Les coffrets devaient s\'assembler sans vis et la gravure rester nette sur chaque pièce.',
      'كان يجب أن تُجمَّع العلب دون براغٍ وأن يبقى النقش واضحًا على كل قطعة.',
    ),
    solution: L(
      'We designed the box with kerf-compensated finger joints, then cut and engraved every panel on the laser in one job.',
      'Nous avons dessiné le coffret avec des tenons compensés de la largeur de coupe, puis découpé et gravé tous les panneaux au laser en une seule opération.',
      'صمّمنا العلبة بوصلات معشّقة معوَّضة بعرض القطع، ثم قصصنا ونقشنا جميع الألواح بالليزر في عملية واحدة.',
    ),
    specs: [
      spec(L('Material', 'Matière', 'المادة'), L('5 mm plywood', 'Contreplaqué 5 mm', 'خشب رقائقي 5 مم')),
      spec(L('Assembly', 'Assemblage', 'التجميع'), L('Laser-cut finger joints', 'Tenons découpés laser', 'وصلات معشّقة بالليزر')),
      spec(L('Quantity', 'Quantité', 'الكمية'), L('300 boxes', '300 coffrets', '300 علبة')),
    ],
    coverImage: IMG.engraved,
    gallery: [shot(IMG.laser, L('Cutting the panels', 'Découpe des panneaux', 'قصّ الألواح'))],
  },
  {
    slug: 'maintenance-preventive-atelier',
    category: 'maintenance',
    featured: false,
    year: 2026,
    title: L('Preventive maintenance contract', 'Contrat de maintenance préventive', 'عقد صيانة وقائية'),
    sector: L('Mechanical engineering', 'Mécanique générale', 'الميكانيك العامة'),
    summary: L(
      'Scheduled visits on a machining shop\'s fleet, with a report after every intervention.',
      'Des visites planifiées sur le parc d\'un atelier d\'usinage, avec un rapport après chaque intervention.',
      'زيارات مبرمجة لأسطول آلات ورشة تشغيل، مع تقرير بعد كل تدخّل.',
    ),
    challenge: L(
      'Unplanned breakdowns were stopping deliveries, and no one tracked the machines\' condition.',
      'Des pannes imprévues bloquaient les livraisons, et personne ne suivait l\'état des machines.',
      'كانت الأعطال المفاجئة توقف التسليمات، ولم يكن أحد يتابع حالة الآلات.',
    ),
    solution: L(
      'A monthly inspection plan per machine — lubrication, wear parts, safety devices, electrical checks — and a written report listing what to plan next.',
      'Un plan d\'inspection mensuel par machine — graissage, pièces d\'usure, sécurités, contrôles électriques — et un rapport écrit des actions à prévoir.',
      'خطة فحص شهرية لكل آلة — تشحيم وقطع التآكل وأنظمة السلامة والفحوص الكهربائية — مع تقرير مكتوب بالإجراءات المطلوبة.',
    ),
    specs: [
      spec(L('Frequency', 'Fréquence', 'الوتيرة'), L('Monthly', 'Mensuelle', 'شهرية')),
      spec(L('Fleet', 'Parc', 'الأسطول'), L('14 machines', '14 machines', '14 آلة')),
      spec(L('Reporting', 'Suivi', 'المتابعة'), L('Report per visit', 'Rapport à chaque visite', 'تقرير بعد كل زيارة')),
    ],
    coverImage: IMG.repair,
    gallery: [shot(IMG.shopCnc, L('The client\'s shop', 'L\'atelier du client', 'ورشة العميل'))],
  },
];

async function main() {
  // ── Admin user (password only set on create; preserved on re-seed) ──
  const email = (process.env.ADMIN_EMAIL ?? 'admin@ts2i.tn').toLowerCase().trim();
  const name = process.env.ADMIN_NAME ?? 'Administrateur TS2I';
  const passwordHash = await bcrypt.hash(
    process.env.ADMIN_PASSWORD ?? 'ChangeMe!2026',
    10,
  );
  await prisma.adminUser.upsert({
    where: { email },
    update: { name },
    create: { email, passwordHash, name, role: 'ADMIN' },
  });

  // ── Global settings ──
  await upsertSetting('identity', {
    name: 'TS2I',
    legalName: 'Technique Solution et Innovation Industriel',
    shortName: 'TS2I',
    tagline: L(
      'Special machines, automation & industrial maintenance',
      'Machines spéciales, automatisme & maintenance industrielle',
      'آلات خاصة، أتمتة وصيانة صناعية',
    ),
    logoPath: '/assets/brand/ts2i-mark.svg',
  });

  await upsertSetting('localization', {
    languages: ['fr', 'en', 'ar'],
    defaultLanguage: 'fr',
  });

  await upsertSetting('navigation', {
    items: [
      { label: L('Home', 'Accueil', 'الرئيسية'), path: '/', pageSlug: 'home' },
      { label: L('Solutions', 'Solutions', 'حلولنا'), path: '/solutions', pageSlug: 'solutions' },
      { label: L('Laser cutting', 'Découpe laser', 'القصّ بالليزر'), path: '/laser', pageSlug: 'laser' },
      { label: L('Projects', 'Réalisations', 'إنجازاتنا'), path: '/realisations', pageSlug: 'realisations' },
      { label: L('About', 'À propos', 'من نحن'), path: '/a-propos', pageSlug: 'a-propos' },
      { label: L('Contact', 'Contact', 'اتصل بنا'), path: '/contact', pageSlug: 'contact' },
    ],
    ctaLabel: L('Request a quote', 'Demander un devis', 'اطلب عرض سعر'),
    ctaHref: QUOTE,
  });

  await upsertSetting('contact', {
    address: L('Ben Arous, Tunisia', 'Ben Arous, Tunisie', 'بن عروس، تونس'),
    phones: ['+216 00 000 000'],
    emails: ['contact@ts2i.tn'],
    whatsapp: '+21600000000',
    hours: L(
      'Mon–Fri 8:00–17:00, Sat 8:00–13:00',
      'Lun–Ven 8h–17h, Sam 8h–13h',
      'الإثنين–الجمعة 8:00–17:00، السبت 8:00–13:00',
    ),
    mapLat: 36.7531,
    mapLng: 10.2189,
    mapEmbedUrl: 'https://www.google.com/maps?q=Ben%20Arous%2C%20Tunisie&z=13&output=embed',
  });

  await upsertSetting('social', {
    facebook: '',
    instagram: '',
    linkedin: '',
    youtube: '',
  });

  await upsertSetting('footer', {
    about: L(
      'Design office and workshop in Ben Arous. We build machines to specification, automate production lines, maintain industrial equipment and run a laser cutting service.',
      'Bureau d\'études et atelier à Ben Arous. Nous fabriquons des machines selon cahier des charges, automatisons les lignes de production, maintenons les équipements industriels et proposons un service de découpe laser.',
      'مكتب دراسات وورشة في بن عروس. نصنع الآلات وفق دفتر الشروط، ونؤتمت خطوط الإنتاج، ونصون المعدّات الصناعية، ونقدّم خدمة القصّ بالليزر.',
    ),
    copyright: L(
      '© {year} TS2I — Technique Solution et Innovation Industriel',
      '© {year} TS2I — Technique Solution et Innovation Industriel',
      '© {year} TS2I — Technique Solution et Innovation Industriel',
    ),
  });

  // ── HOME ──
  await seedPage(
    'home',
    L('Home', 'Accueil', 'الرئيسية'),
    seo(
      L('TS2I — Special machines, automation & industrial maintenance in Ben Arous', 'TS2I — Machines spéciales, automatisme et maintenance industrielle à Ben Arous', 'TS2I — آلات خاصة وأتمتة وصيانة صناعية في بن عروس'),
      L('Design office and workshop in Ben Arous, Tunisia: machines built to your specification, industrial automation, maintenance and laser cutting.', 'Bureau d\'études et atelier à Ben Arous : machines selon cahier des charges, automatisme industriel, maintenance et découpe laser.', 'مكتب دراسات وورشة في بن عروس: آلات وفق دفتر الشروط، أتمتة صناعية، صيانة وقصّ بالليزر.'),
    ),
    0,
    [
      { type: 'hero', content: {
        title: L('Machines built to your specification.', 'Des machines construites sur votre cahier des charges.', 'آلات تُصنع وفق دفتر شروطكم.'),
        subtitle: L(
          'Design office and workshop in Ben Arous: we design, build, automate and maintain the equipment your production runs on — and cut your parts on our laser.',
          'Bureau d\'études et atelier à Ben Arous : nous concevons, fabriquons, automatisons et maintenons les équipements de votre production — et découpons vos pièces au laser.',
          'مكتب دراسات وورشة في بن عروس: نصمّم ونصنع ونؤتمت ونصون معدّات إنتاجكم — ونقصّ قطعكم بالليزر.',
        ),
        primaryCta: { label: L('Request a quote', 'Demander un devis', 'اطلب عرض سعر'), href: QUOTE },
        secondaryCta: { label: L('See our projects', 'Voir nos réalisations', 'شاهد إنجازاتنا'), href: '/realisations' },
        readout: [
          { label: L('Workshop', 'Atelier', 'الورشة'), value: L('Ben Arous, Tunisia', 'Ben Arous, Tunisie', 'بن عروس، تونس') },
          { label: L('From', 'Du', 'من'), value: L('specification to commissioning', 'cahier des charges à la mise en service', 'دفتر الشروط إلى التشغيل') },
          { label: L('Laser', 'Laser', 'الليزر'), value: L('plexiglass, wood, textile, plastics', 'plexiglass, bois, textile, plastiques', 'بليكسيغلاس، خشب، نسيج، بلاستيك') },
        ],
      } },
      { type: 'serviceSelector', content: {
        title: L('Four trades, one workshop', 'Quatre métiers, un seul atelier', 'أربع مهن في ورشة واحدة'),
        intro: L(
          'One contact from the first sketch to the last spare part.',
          'Un seul interlocuteur, du premier croquis à la dernière pièce de rechange.',
          'مخاطب واحد من أول رسم إلى آخر قطعة غيار.',
        ),
        items: [
          {
            icon: 'gear',
            title: L('Special machines', 'Machines spéciales', 'آلات خاصة'),
            summary: L(
              'We start from your need — throughput, footprint, safety, budget — to design and build a one-off machine: assembly stations, test benches, conveyors, presses, packing machines.',
              'Nous partons de votre besoin — cadence, encombrement, sécurité, budget — pour concevoir et construire une machine unique : postes d\'assemblage, bancs de test, convoyeurs, presses, machines de conditionnement.',
              'ننطلق من حاجتكم — الوتيرة والمساحة والسلامة والميزانية — لتصميم وصنع آلة فريدة: محطّات تجميع، منصّات اختبار، نواقل، مكابس، آلات تعبئة.',
            ),
            bullets: [
              L('3D design and engineering', 'Étude et conception 3D', 'دراسة وتصميم ثلاثي الأبعاد'),
              L('Welded frames, machining, assembly', 'Mécano-soudure, usinage, assemblage', 'هياكل ملحومة، تشغيل، تجميع'),
              L('Electrical and pneumatic integration', 'Intégration électrique et pneumatique', 'دمج كهربائي وهوائي'),
              L('Commissioning and operator training', 'Mise en service et formation', 'تشغيل وتكوين المشغّلين'),
            ],
            image: IMG.special,
            ctaLabel: L('Our solutions', 'Nos solutions', 'حلولنا'),
            href: '/solutions',
          },
          {
            icon: 'cpu',
            title: L('Industrial automation', 'Automatisme industriel', 'الأتمتة الصناعية'),
            summary: L(
              'PLC programming, operator panels, control cabinets and safety upgrades — for new machines and for the ones already on your floor.',
              'Programmation d\'automates, interfaces opérateur, armoires de commande et mise en sécurité — pour vos machines neuves comme pour celles déjà en production.',
              'برمجة المتحكّمات وواجهات التشغيل وخزائن التحكّم وتحسين السلامة — للآلات الجديدة وتلك الموجودة في مصنعكم.',
            ),
            bullets: [
              L('PLC and HMI programming', 'Programmation API et IHM', 'برمجة المتحكّمات وواجهات التشغيل'),
              L('Cabinet design and wiring', 'Conception et câblage d\'armoires', 'تصميم وتمديد الخزائن'),
              L('Drives, sensors, safety', 'Variateurs, capteurs, sécurités', 'مغيّرات السرعة، حسّاسات، سلامة'),
              L('Retrofit of older machines', 'Rétrofit de machines anciennes', 'تحديث الآلات القديمة'),
            ],
            image: IMG.panel,
            ctaLabel: L('Our solutions', 'Nos solutions', 'حلولنا'),
            href: '/solutions',
          },
          {
            icon: 'wrench',
            title: L('Industrial maintenance', 'Maintenance industrielle', 'الصيانة الصناعية'),
            summary: L(
              'Breakdown repair, preventive maintenance and overhauls. We find the fault, fix it, and help you avoid the next one.',
              'Dépannage, maintenance préventive et remise en état. Nous trouvons la panne, la réparons et vous aidons à éviter la suivante.',
              'إصلاح الأعطال والصيانة الوقائية والتجديد. نكتشف العطل ونصلحه ونساعدكم على تفادي العطل القادم.',
            ),
            bullets: [
              L('On-site diagnosis and repair', 'Diagnostic et dépannage sur site', 'تشخيص وإصلاح في الموقع'),
              L('Scheduled preventive maintenance', 'Maintenance préventive planifiée', 'صيانة وقائية مبرمجة'),
              L('Overhaul and modernisation', 'Remise en état et modernisation', 'تجديد وتحديث'),
              L('Made-to-order spare parts', 'Pièces de rechange sur mesure', 'قطع غيار حسب الطلب'),
            ],
            image: IMG.repair,
            ctaLabel: L('Our solutions', 'Nos solutions', 'حلولنا'),
            href: '/solutions',
          },
          {
            icon: 'laser',
            title: L('Laser cutting & engraving', 'Découpe & gravure laser', 'القصّ والنقش بالليزر'),
            summary: L(
              'Laser cutting and engraving of plexiglass, wood and MDF up to 5 mm, textiles and plastics — from a single part to a full run.',
              'Découpe et gravure laser de plexiglass, bois et MDF jusqu\'à 5 mm, textiles et plastiques — de la pièce unique à la série.',
              'قصّ ونقش بالليزر للبليكسيغلاس والخشب وMDF حتى 5 مم والأقمشة والبلاستيك — من قطعة واحدة إلى سلسلة كاملة.',
            ),
            bullets: [
              L('Plexiglass (PMMA)', 'Plexiglass (PMMA)', 'بليكسيغلاس (PMMA)'),
              L('Wood, plywood, MDF', 'Bois, contreplaqué, MDF', 'خشب، رقائقي، MDF'),
              L('Fabrics and textiles', 'Tissus et textiles', 'أقمشة ومنسوجات'),
              L('Technical plastics', 'Plastiques techniques', 'بلاستيك تقني'),
            ],
            image: IMG.laser,
            ctaLabel: L('The laser service', 'Le service laser', 'خدمة الليزر'),
            href: '/laser',
          },
        ],
      } },
      { type: 'processChain', content: {
        title: L('From specification to commissioning', 'Du cahier des charges à la mise en service', 'من دفتر الشروط إلى التشغيل'),
        intro: L(
          'Every machine follows the same path, so you always know where your project stands.',
          'Chaque machine suit le même chemin : vous savez à chaque étape où en est votre projet.',
          'تسلك كل آلة المسار نفسه، فتعرفون في كل مرحلة أين وصل مشروعكم.',
        ),
        steps: PROCESS_STEPS,
      } },
      { type: 'projectsShowcase', content: {
        title: L('Recent projects', 'Réalisations récentes', 'إنجازات حديثة'),
        intro: L(
          'Machines, retrofits and laser work from our workshop.',
          'Machines, rétrofits et travaux laser sortis de notre atelier.',
          'آلات وتحديثات وأعمال ليزر خرجت من ورشتنا.',
        ),
        trade: '',
        featuredOnly: true,
        limit: 4,
        showFilters: false,
        ctaLabel: L('All projects', 'Toutes les réalisations', 'كل الإنجازات'),
        ctaHref: '/realisations',
      } },
      { type: 'materialsTable', content: {
        title: L('What our laser cuts', 'Ce que notre laser découpe', 'ما يقصّه الليزر لدينا'),
        intro: L(
          'Our CO₂ laser works the non-metallic materials below — one-off parts, prototypes or full runs.',
          'Notre laser CO₂ travaille les matières non métalliques ci-dessous — pièce unique, prototype ou série.',
          'يعمل ليزر CO₂ لدينا على المواد غير المعدنية التالية — قطعة واحدة أو نموذج أولي أو سلسلة.',
        ),
        rows: MATERIALS,
        note: MATERIALS_NOTE,
        ctaLabel: L('The laser service', 'Le service laser', 'خدمة الليزر'),
        ctaHref: '/laser',
      } },
      { type: 'sectorsStrip', content: {
        title: L('Industries we work with', 'Les secteurs que nous accompagnons', 'القطاعات التي نرافقها'),
        items: SECTORS,
      } },
      { type: 'ctaBanner', content: CTA_DEFAULT },
    ],
  );

  // ── SOLUTIONS ──
  await seedPage(
    'solutions',
    L('Solutions', 'Solutions', 'حلولنا'),
    seo(
      L('Our solutions — special machines, automation, maintenance | TS2I', 'Nos solutions — machines spéciales, automatisme, maintenance | TS2I', 'حلولنا — آلات خاصة، أتمتة، صيانة | TS2I'),
      L('Special machines built to specification, PLC automation and control cabinets, preventive and corrective industrial maintenance in Ben Arous.', 'Machines spéciales sur cahier des charges, automatisme et armoires de commande, maintenance industrielle préventive et corrective à Ben Arous.', 'آلات خاصة وفق دفتر الشروط، أتمتة وخزائن تحكّم، صيانة صناعية وقائية وتصحيحية في بن عروس.'),
    ),
    1,
    [
      { type: 'pageHeader', content: {
        title: L('Our solutions', 'Nos solutions', 'حلولنا'),
        intro: L(
          'From design to maintenance, one partner for your production equipment.',
          'De l\'étude à la maintenance, un seul interlocuteur pour vos équipements de production.',
          'من الدراسة إلى الصيانة، شريك واحد لمعدّات إنتاجكم.',
        ),
        image: IMG.shopLine,
      } },
      { type: 'splitFeature', content: {
        title: L('Special machines built to your specification', 'Machines spéciales sur cahier des charges', 'آلات خاصة وفق دفتر الشروط'),
        body: L(
          'When no catalogue machine fits your process, we build the one that does. We start from your part, your throughput and your floor space, and come back with a design you can approve before we cut any steel.\n\nOur workshop handles the welded frames, machining and assembly; our automation team wires and programs the machine. You get a single contact, complete drawings and a machine that is tested before it leaves us.',
          'Quand aucune machine du catalogue ne correspond à votre procédé, nous construisons celle qui convient. Nous partons de votre pièce, de votre cadence et de votre surface au sol, et vous présentons une conception à valider avant de couper le moindre acier.\n\nNotre atelier réalise la mécano-soudure, l\'usinage et l\'assemblage ; notre équipe automatisme câble et programme la machine. Vous avez un seul interlocuteur, des plans complets et une machine testée avant de quitter nos murs.',
          'عندما لا تناسب أي آلة جاهزة طريقة عملكم، نصنع الآلة المناسبة. ننطلق من قطعتكم ووتيرتكم ومساحة مصنعكم، ونقدّم لكم تصميمًا توافقون عليه قبل قصّ أي قطعة فولاذ.\n\nتتولّى ورشتنا اللحام والتشغيل والتجميع، ويتولّى فريق الأتمتة التمديد والبرمجة. لكم مخاطب واحد ومخطّطات كاملة وآلة مختبرة قبل خروجها من عندنا.',
        ),
        bullets: [
          L('Assembly and test stations', 'Postes d\'assemblage et de test', 'محطّات تجميع واختبار'),
          L('Conveyors and handling', 'Convoyeurs et manutention', 'نواقل ومناولة'),
          L('Presses, jigs and fixtures', 'Presses, gabarits et montages', 'مكابس وقوالب وتجهيزات'),
          L('Packing and dosing machines', 'Machines de conditionnement et de dosage', 'آلات التعبئة والتجريع'),
        ],
        image: IMG.rollers,
        imageSide: 'right',
        tone: 'light',
        ctaLabel: L('Discuss your machine', 'Parler de votre machine', 'ناقشوا آلتكم'),
        ctaHref: QUOTE,
      } },
      { type: 'splitFeature', content: {
        title: L('Industrial automation', 'Automatisme industriel', 'الأتمتة الصناعية'),
        body: L(
          'We design and wire control cabinets, program PLCs and operator panels, and bring older machines up to current safety standards.\n\nEvery program we write is commented and handed over with its source code and electrical diagrams — your machine stays maintainable, by us or by anyone else.',
          'Nous concevons et câblons les armoires de commande, programmons automates et interfaces opérateur, et mettons les machines anciennes aux normes de sécurité actuelles.\n\nChaque programme est commenté et remis avec son code source et ses schémas électriques : votre machine reste maintenable, par nous ou par n\'importe qui d\'autre.',
          'نصمّم ونمدّد خزائن التحكّم ونبرمج المتحكّمات وواجهات التشغيل، ونرتقي بالآلات القديمة إلى معايير السلامة الحالية.\n\nكل برنامج نكتبه موثّق ويُسلَّم مع شفرته المصدرية ومخطّطاته الكهربائية: تبقى آلتكم قابلة للصيانة، من قبلنا أو من قبل أي طرف آخر.',
        ),
        bullets: [
          L('PLC and HMI programming', 'Programmation API et IHM', 'برمجة المتحكّمات وواجهات التشغيل'),
          L('Control cabinet design and wiring', 'Conception et câblage d\'armoires', 'تصميم وتمديد خزائن التحكّم'),
          L('Variable-speed drives and sensors', 'Variateurs de vitesse et capteurs', 'مغيّرات السرعة والحسّاسات'),
          L('Safety upgrades and retrofits', 'Mise en sécurité et rétrofit', 'تحسين السلامة والتحديث'),
        ],
        image: IMG.panel,
        imageSide: 'left',
        tone: 'dark',
        ctaLabel: L('Automate a machine', 'Automatiser une machine', 'أتمتة آلة'),
        ctaHref: QUOTE,
      } },
      { type: 'splitFeature', content: {
        title: L('Industrial maintenance', 'Maintenance industrielle', 'الصيانة الصناعية'),
        body: L(
          'A stopped machine costs more every hour. We diagnose and repair breakdowns on site, overhaul worn equipment, and make spare parts that are no longer sold.\n\nWith a preventive maintenance plan, we visit on a schedule, check what wears, and tell you in writing what to plan before it fails.',
          'Une machine à l\'arrêt coûte plus cher à chaque heure. Nous diagnostiquons et réparons les pannes sur site, remettons en état les équipements usés et fabriquons les pièces qui ne se vendent plus.\n\nAvec un plan de maintenance préventive, nous passons à date fixe, contrôlons ce qui s\'use et vous indiquons par écrit ce qu\'il faut prévoir avant la panne.',
          'كل ساعة توقّف لآلة ترفع التكلفة. نشخّص الأعطال ونصلحها في الموقع، ونجدّد المعدّات المتآكلة، ونصنع قطع الغيار التي لم تعد تُباع.\n\nمع خطة صيانة وقائية نزوركم في مواعيد ثابتة، ونفحص ما يتآكل، ونبلغكم كتابيًا بما يجب التخطيط له قبل العطل.',
        ),
        bullets: [
          L('Breakdown repair on site', 'Dépannage sur site', 'إصلاح الأعطال في الموقع'),
          L('Preventive maintenance plans', 'Plans de maintenance préventive', 'خطط صيانة وقائية'),
          L('Overhauls and modernisation', 'Remise en état et modernisation', 'تجديد وتحديث'),
          L('Spare parts made to order', 'Pièces de rechange sur mesure', 'قطع غيار حسب الطلب'),
        ],
        image: IMG.repair,
        imageSide: 'right',
        tone: 'light',
        ctaLabel: L('Report a breakdown', 'Signaler une panne', 'الإبلاغ عن عطل'),
        ctaHref: QUOTE,
      } },
      { type: 'processChain', content: {
        title: L('How a project runs', 'Comment se déroule un projet', 'كيف يسير المشروع'),
        intro: L(
          'Six steps, with your approval before fabrication starts.',
          'Six étapes, avec votre validation avant le début de la fabrication.',
          'ستّ مراحل، مع موافقتكم قبل بدء التصنيع.',
        ),
        steps: PROCESS_STEPS,
      } },
      { type: 'faq', content: {
        title: L('Questions we often get', 'Questions fréquentes', 'أسئلة متكرّرة'),
        items: [
          {
            q: L('Can you work on a machine from another manufacturer?', 'Intervenez-vous sur des machines d\'autres marques ?', 'هل تتدخّلون على آلات من علامات أخرى؟'),
            a: L('Yes. Most of our maintenance and retrofit work is on machines we did not build. We start with a diagnosis visit.', 'Oui. L\'essentiel de nos travaux de maintenance et de rétrofit porte sur des machines que nous n\'avons pas construites. Nous commençons par une visite de diagnostic.', 'نعم. معظم أعمال الصيانة والتحديث لدينا على آلات لم نصنعها. نبدأ بزيارة تشخيص.'),
          },
          {
            q: L('My specification is incomplete. Is that a problem?', 'Mon cahier des charges est incomplet, est-ce un problème ?', 'دفتر الشروط لديّ غير مكتمل، هل هذه مشكلة؟'),
            a: L('No. We often write it with you: a site visit, your parts and your constraints are enough to start.', 'Non. Nous le rédigeons souvent avec vous : une visite, vos pièces et vos contraintes suffisent pour commencer.', 'لا. كثيرًا ما نحرّره معكم: تكفي زيارة وقطعكم وقيودكم للبدء.'),
          },
          {
            q: L('How long does a special machine take?', 'Quel délai pour une machine spéciale ?', 'ما هي مدّة إنجاز آلة خاصة؟'),
            a: L('It depends on complexity — typically a few weeks for a station, longer for a full line. The schedule is fixed in the quote.', 'Cela dépend de la complexité — quelques semaines pour un poste, davantage pour une ligne complète. Le planning est fixé dans le devis.', 'يتوقّف ذلك على التعقيد — بضعة أسابيع لمحطّة وأكثر لخطّ كامل. يُحدَّد الجدول الزمني في عرض السعر.'),
          },
          {
            q: L('Do you offer maintenance contracts?', 'Proposez-vous des contrats de maintenance ?', 'هل تقدّمون عقود صيانة؟'),
            a: L('Yes — scheduled visits with a written report each time, plus priority call-out for breakdowns.', 'Oui — des visites planifiées avec un rapport écrit à chaque passage, et une intervention prioritaire en cas de panne.', 'نعم — زيارات مبرمجة مع تقرير مكتوب في كل مرّة، وتدخّل ذو أولوية عند الأعطال.'),
          },
        ],
      } },
      { type: 'ctaBanner', content: CTA_DEFAULT },
    ],
  );

  // ── LASER ──
  await seedPage(
    'laser',
    L('Laser cutting', 'Découpe laser', 'القصّ بالليزر'),
    seo(
      L('Laser cutting & engraving in Ben Arous — plexiglass, wood, textile | TS2I', 'Découpe et gravure laser à Ben Arous — plexiglass, bois, textile | TS2I', 'القصّ والنقش بالليزر في بن عروس — بليكسيغلاس، خشب، نسيج | TS2I'),
      L('Laser cutting and engraving of plexiglass, wood and MDF up to 5 mm, textiles and plastics. Single parts, prototypes and runs.', 'Découpe et gravure laser de plexiglass, bois et MDF jusqu\'à 5 mm, textiles et plastiques. Pièce unique, prototype et série.', 'قصّ ونقش بالليزر للبليكسيغلاس والخشب وMDF حتى 5 مم والأقمشة والبلاستيك. قطعة واحدة ونماذج وسلاسل.'),
    ),
    2,
    [
      { type: 'pageHeader', content: {
        title: L('Laser cutting & engraving', 'Découpe & gravure laser', 'القصّ والنقش بالليزر'),
        intro: L(
          'Plexiglass, wood and MDF up to 5 mm, textiles and plastics: we cut and engrave your parts, from one to a full run.',
          'Plexiglass, bois et MDF jusqu\'à 5 mm, textiles et plastiques : nous découpons et gravons vos pièces, de l\'unité à la série.',
          'بليكسيغلاس وخشب وMDF حتى 5 مم وأقمشة وبلاستيك: نقصّ وننقش قطعكم من قطعة واحدة إلى سلسلة كاملة.',
        ),
        image: IMG.laser,
      } },
      { type: 'materialsTable', content: {
        title: L('Materials', 'Matières', 'المواد'),
        intro: L(
          'What we cut and engrave, and what it is usually for.',
          'Ce que nous découpons et gravons, et à quoi cela sert le plus souvent.',
          'ما نقصّه وننقشه، وفيمَ يُستخدم عادةً.',
        ),
        rows: [
          ...MATERIALS,
          {
            swatch: 'leather',
            material: L('Leather', 'Cuir', 'جلد'),
            cut: L('Yes', 'Oui', 'نعم'),
            engrave: L('Yes', 'Oui', 'نعم'),
            uses: L('Labels, leather goods', 'Étiquettes, maroquinerie', 'ملصقات، مصنوعات جلدية'),
          },
          {
            swatch: 'card',
            material: L('Card & paper', 'Carton & papier', 'كرتون وورق'),
            cut: L('Yes', 'Oui', 'نعم'),
            engrave: L('Marking', 'Marquage', 'وسم'),
            uses: L('Packaging prototypes, invitations', 'Prototypes d\'emballage, faire-part', 'نماذج تغليف، بطاقات دعوة'),
          },
        ],
        note: MATERIALS_NOTE,
        ctaLabel: L('', '', ''),
        ctaHref: '',
      } },
      { type: 'splitFeature', content: {
        title: L('Send us your file — or your sketch', 'Envoyez-nous votre fichier — ou votre croquis', 'أرسلوا لنا ملفّكم — أو رسمكم'),
        body: L(
          'Vector files go straight to the machine. No file? We draw the part from your sketch, a sample or a photo with dimensions, and send you a proof before cutting.\n\nWe can also assemble, glue or finish the pieces so they arrive ready to use.',
          'Les fichiers vectoriels partent directement en machine. Pas de fichier ? Nous dessinons la pièce à partir de votre croquis, d\'un échantillon ou d\'une photo cotée, et vous envoyons un aperçu avant découpe.\n\nNous pouvons aussi assembler, coller ou finir les pièces pour qu\'elles arrivent prêtes à l\'emploi.',
          'تذهب الملفّات المتّجهة مباشرة إلى الآلة. لا يوجد ملف؟ نرسم القطعة من رسمكم أو عيّنة أو صورة بالأبعاد، ونرسل لكم معاينة قبل القصّ.\n\nيمكننا أيضًا تجميع القطع أو لصقها أو تشطيبها لتصلكم جاهزة للاستعمال.',
        ),
        bullets: [
          L('Vector files: DXF, SVG, AI, PDF', 'Fichiers vectoriels : DXF, SVG, AI, PDF', 'ملفّات متّجهة: DXF وSVG وAI وPDF'),
          L('Drawing from your sketch or sample', 'Dessin d\'après croquis ou échantillon', 'رسم انطلاقًا من مخطّطكم أو عيّنتكم'),
          L('Single parts, prototypes, runs', 'Pièce unique, prototype, série', 'قطعة واحدة، نموذج أولي، سلسلة'),
          L('Assembly and finishing on request', 'Assemblage et finition sur demande', 'تجميع وتشطيب عند الطلب'),
        ],
        image: IMG.engraved,
        imageSide: 'right',
        tone: 'dark',
        ctaLabel: L('Send a file', 'Envoyer un fichier', 'أرسل ملفًّا'),
        ctaHref: QUOTE,
      } },
      { type: 'projectsShowcase', content: {
        title: L('Laser work', 'Travaux laser', 'أعمال الليزر'),
        intro: L('', '', ''),
        trade: 'laser',
        featuredOnly: false,
        limit: 6,
        showFilters: false,
        ctaLabel: L('All projects', 'Toutes les réalisations', 'كل الإنجازات'),
        ctaHref: '/realisations',
      } },
      { type: 'faq', content: {
        title: L('Laser questions', 'Questions sur le laser', 'أسئلة حول الليزر'),
        items: [
          {
            q: L('Which file formats do you accept?', 'Quels formats de fichier acceptez-vous ?', 'ما صيغ الملفّات التي تقبلونها؟'),
            a: L('DXF, SVG, AI and vector PDF. Send dimensions with any image file and we will redraw it.', 'DXF, SVG, AI et PDF vectoriel. Avec une image, indiquez les dimensions et nous la redessinons.', 'DXF وSVG وAI وPDF المتّجه. مع أي صورة أرسلوا الأبعاد ونعيد رسمها.'),
          },
          {
            q: L('Do you cut single parts?', 'Faites-vous de la pièce unique ?', 'هل تقصّون قطعة واحدة؟'),
            a: L('Yes — prototypes and one-offs are welcome, as are runs of several hundred pieces.', 'Oui — prototypes et pièces uniques sont les bienvenus, tout comme les séries de plusieurs centaines de pièces.', 'نعم — نرحّب بالنماذج والقطع الفريدة، وكذلك بالسلاسل من عدّة مئات القطع.'),
          },
          {
            q: L('Can you supply the material?', 'Pouvez-vous fournir la matière ?', 'هل يمكنكم توفير المادة؟'),
            a: L('Yes, for common sheets (plexiglass, plywood, MDF). You can also bring your own.', 'Oui, pour les plaques courantes (plexiglass, contreplaqué, MDF). Vous pouvez aussi apporter la vôtre.', 'نعم، بالنسبة للألواح الشائعة (بليكسيغلاس، رقائقي، MDF). ويمكنكم أيضًا إحضار مادّتكم.'),
          },
          {
            q: L('Why won\'t you cut PVC?', 'Pourquoi refusez-vous le PVC ?', 'لماذا ترفضون قصّ PVC؟'),
            a: L('Laser-cutting PVC releases chlorine gas, which is toxic and corrodes the machine. We suggest an alternative material instead.', 'La découpe laser du PVC dégage du chlore, toxique et corrosif pour la machine. Nous vous proposons une matière de remplacement.', 'يطلق قصّ PVC بالليزر غاز الكلور السامّ والمسبّب لتآكل الآلة. نقترح عليكم مادة بديلة.'),
          },
        ],
      } },
      { type: 'ctaBanner', content: {
        ...CTA_DEFAULT,
        title: L('A file to cut?', 'Un fichier à découper ?', 'لديكم ملفّ للقصّ؟'),
        text: L(
          'Send it with the material, thickness and quantity — we reply with a price and a lead time.',
          'Envoyez-le avec la matière, l\'épaisseur et la quantité — nous répondons avec un prix et un délai.',
          'أرسلوه مع المادة والسماكة والكمية — نردّ عليكم بالسعر والأجل.',
        ),
        ctaLabel: L('Request a laser quote', 'Demander un devis laser', 'اطلب عرض سعر لليزر'),
      } },
    ],
  );

  // ── RÉALISATIONS ──
  await seedPage(
    'realisations',
    L('Projects', 'Réalisations', 'إنجازاتنا'),
    seo(
      L('Projects — machines, automation, maintenance, laser | TS2I', 'Réalisations — machines, automatisme, maintenance, laser | TS2I', 'إنجازاتنا — آلات، أتمتة، صيانة، ليزر | TS2I'),
      L('Special machines, control cabinets, overhauls and laser work built in our Ben Arous workshop.', 'Machines spéciales, armoires de commande, remises en état et travaux laser réalisés dans notre atelier de Ben Arous.', 'آلات خاصة وخزائن تحكّم وتجديدات وأعمال ليزر أُنجزت في ورشتنا ببن عروس.'),
    ),
    3,
    [
      { type: 'pageHeader', content: {
        title: L('Projects', 'Réalisations', 'إنجازاتنا'),
        intro: L(
          'A selection of machines, automation work, overhauls and laser jobs. Many clients ask us to keep their name confidential — we do.',
          'Une sélection de machines, d\'automatismes, de remises en état et de travaux laser. Beaucoup de clients nous demandent la confidentialité : nous la respectons.',
          'مختارات من الآلات وأعمال الأتمتة والتجديد والليزر. يطلب كثير من العملاء السرّية ونحن نحترمها.',
        ),
        image: IMG.shopCnc,
      } },
      { type: 'projectsShowcase', content: {
        title: L('', '', ''),
        intro: L('', '', ''),
        trade: '',
        featuredOnly: false,
        limit: 0,
        showFilters: true,
        ctaLabel: L('', '', ''),
        ctaHref: '',
      } },
      { type: 'ctaBanner', content: CTA_DEFAULT },
    ],
  );

  // ── À PROPOS ──
  await seedPage(
    'a-propos',
    L('About', 'À propos', 'من نحن'),
    seo(
      L('About TS2I — design office and workshop in Ben Arous', 'À propos de TS2I — bureau d\'études et atelier à Ben Arous', 'من نحن — مكتب دراسات وورشة في بن عروس | TS2I'),
      L('Technique Solution et Innovation Industriel: mechanical design, automation and maintenance for Tunisian industry.', 'Technique Solution et Innovation Industriel : conception mécanique, automatisme et maintenance au service de l\'industrie tunisienne.', 'تقنية، حلول وابتكار صناعي: تصميم ميكانيكي وأتمتة وصيانة في خدمة الصناعة التونسية.'),
    ),
    4,
    [
      { type: 'pageHeader', content: {
        title: L('About TS2I', 'À propos de TS2I', 'من نحن'),
        intro: L(
          'Technique Solution et Innovation Industriel: a design office and a workshop in Ben Arous, working for Tunisian industry.',
          'Technique Solution et Innovation Industriel : un bureau d\'études et un atelier à Ben Arous, au service de l\'industrie tunisienne.',
          'تقنية، حلول وابتكار صناعي: مكتب دراسات وورشة في بن عروس في خدمة الصناعة التونسية.',
        ),
        image: IMG.floor,
      } },
      { type: 'splitFeature', content: {
        title: L('Who we are', 'Qui sommes-nous', 'من نحن'),
        body: L(
          'TS2I was founded on a simple observation: manufacturers need a partner who understands a production line, can design the machine it is missing, and can keep it running for years.\n\nOur team brings together mechanical design, automation and maintenance under one roof. That is what lets us take a project from the specification to commissioning — and stay close afterwards.',
          'TS2I est née d\'un constat simple : les industriels ont besoin d\'un partenaire qui comprend une ligne de production, sait concevoir la machine qui lui manque et la faire tourner pendant des années.\n\nNotre équipe réunit sous un même toit la conception mécanique, l\'automatisme et la maintenance. C\'est ce qui nous permet de mener un projet du cahier des charges à la mise en service — et de rester présents ensuite.',
          'تأسّست TS2I انطلاقًا من ملاحظة بسيطة: يحتاج الصناعيون إلى شريك يفهم خط الإنتاج، ويعرف كيف يصمّم الآلة التي تنقصه، ويحافظ على تشغيلها لسنوات.\n\nيجمع فريقنا تحت سقف واحد التصميم الميكانيكي والأتمتة والصيانة. وهذا ما يمكّننا من قيادة المشروع من دفتر الشروط إلى التشغيل — والبقاء إلى جانبكم بعده.',
        ),
        bullets: [],
        image: IMG.millClose,
        imageSide: 'right',
        tone: 'light',
        ctaLabel: L('', '', ''),
        ctaHref: '',
      } },
      { type: 'featureGrid', content: {
        title: L('How we work', 'Notre façon de travailler', 'طريقة عملنا'),
        intro: L('', '', ''),
        items: [
          { icon: 'handshake', title: L('One contact', 'Un interlocuteur unique', 'مخاطب واحد'), text: L('Design, fabrication, automation and maintenance with the same team — no hand-offs between subcontractors.', 'Étude, fabrication, automatisme et maintenance avec la même équipe — sans relais entre sous-traitants.', 'الدراسة والتصنيع والأتمتة والصيانة مع الفريق نفسه — دون تنقّل بين المقاولين.') },
          { icon: 'ruler', title: L('Built to measure', 'Du sur-mesure', 'حسب المقاس'), text: L('Each machine answers one specification. We adapt to your process, not the other way round.', 'Chaque machine répond à un cahier des charges. Nous nous adaptons à votre procédé, pas l\'inverse.', 'كل آلة تستجيب لدفتر شروط واحد. نتكيّف مع طريقة عملكم لا العكس.') },
          { icon: 'clock', title: L('Fast response', 'Réactivité', 'سرعة الاستجابة'), text: L('Based in Ben Arous, close to the main industrial zones of Greater Tunis.', 'Basés à Ben Arous, près des principales zones industrielles du Grand Tunis.', 'مقرّنا في بن عروس، قرب أهمّ المناطق الصناعية في تونس الكبرى.') },
          { icon: 'file', title: L('Open documentation', 'Documentation remise', 'وثائق مسلَّمة'), text: L('Drawings, diagrams and source code are handed over. Your equipment stays yours to maintain.', 'Plans, schémas et programmes source vous sont remis. Votre équipement reste maintenable.', 'تُسلَّم المخطّطات والرسوم والبرامج المصدرية. تبقى معدّاتكم قابلة للصيانة.') },
        ],
      } },
      { type: 'galleryGrid', content: {
        title: L('The workshop', 'L\'atelier', 'الورشة'),
        intro: L('', '', ''),
        items: [
          { image: IMG.weldArc, caption: L('Welding', 'Soudure', 'اللحام') },
          { image: IMG.spindle, caption: L('Machining', 'Usinage', 'التشغيل') },
          { image: IMG.laser, caption: L('Laser cutting', 'Découpe laser', 'القصّ بالليزر') },
          { image: IMG.panel, caption: L('Control panels', 'Pupitres de commande', 'لوحات التحكّم') },
          { image: IMG.chuck, caption: L('Turning', 'Tournage', 'الخراطة') },
          { image: IMG.part, caption: L('Prototyping', 'Prototypage', 'النماذج الأولية') },
        ],
      } },
      { type: 'sectorsStrip', content: {
        title: L('Industries we work with', 'Les secteurs que nous accompagnons', 'القطاعات التي نرافقها'),
        items: SECTORS,
      } },
      { type: 'ctaBanner', content: CTA_DEFAULT },
    ],
  );

  // ── CONTACT ──
  await seedPage(
    'contact',
    L('Contact', 'Contact', 'اتصل بنا'),
    seo(
      L('Contact & quote — TS2I, Ben Arous', 'Contact & devis — TS2I, Ben Arous', 'اتصل بنا واطلب عرض سعر — TS2I، بن عروس'),
      L('Describe your need — machine, automation, maintenance or laser cutting — and we call you back within one working day.', 'Décrivez votre besoin — machine, automatisme, maintenance ou découpe laser — et nous vous rappelons sous 24 h ouvrées.', 'صِفوا حاجتكم — آلة أو أتمتة أو صيانة أو قصّ بالليزر — ونعاود الاتصال بكم خلال يوم عمل.'),
    ),
    5,
    [
      { type: 'pageHeader', content: {
        title: L('Contact & quote', 'Contact & devis', 'اتصل بنا واطلب عرض سعر'),
        intro: L(
          'Describe your need: we call you back within one working day.',
          'Décrivez votre besoin : nous vous rappelons sous 24 heures ouvrées.',
          'صِفوا حاجتكم: نعاود الاتصال بكم خلال يوم عمل واحد.',
        ),
        image: '',
      } },
      { type: 'contactBlock', content: {
        title: L('Reach the workshop', 'Joindre l\'atelier', 'تواصلوا مع الورشة'),
        intro: L(
          'Call, write or come by. For a quote, the form below goes straight to our design office.',
          'Appelez, écrivez ou passez nous voir. Pour un devis, le formulaire va directement à notre bureau d\'études.',
          'اتصلوا أو اكتبوا أو زورونا. لطلب عرض سعر، يصل النموذج مباشرة إلى مكتب الدراسات.',
        ),
        formTitle: L('Request a quote', 'Demander un devis', 'اطلب عرض سعر'),
        showMap: true,
      } },
    ],
  );

  // ── Demo réalisations — upserted by slug, so projects an editor created in
  // the admin survive a re-seed; the demo ones are reset to their seed copy. ──
  for (const [order, p] of PROJECTS.entries()) {
    const data = { ...p, order, isPublished: true };
    await prisma.project.upsert({
      where: { slug: p.slug },
      update: data,
      create: data,
    });
  }

  // eslint-disable-next-line no-console
  console.log(
    `✔ Seed complete: admin, settings, 6 pages and ${PROJECTS.length} réalisations (FR/EN/AR).`,
  );
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
