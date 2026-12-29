/**
 * Every piece of admin interface copy, in the three site languages.
 *
 * The admin follows the same convention as the public site: strings are
 * `{en,fr,ar}` objects resolved through the impure `| localize` pipe, so they
 * re-render the instant the language changes. The active language is the
 * `:lang` segment of the URL (`/fr/admin/pages` → French admin), set by
 * `langGuard` and switchable from the topbar.
 *
 * Page *content* is not here — that is authored per-language in the CMS itself.
 */
import { LocalizedString } from '../core/models';

/** LocalizedString helper — mirrors the one used by the public components. */
export const L = (en: string, fr: string, ar: string): LocalizedString => ({ en, fr, ar });

export const T = {
  common: {
    loading: L('Loading…', 'Chargement…', 'جارٍ التحميل…'),
    save: L('Save', 'Enregistrer', 'حفظ'),
    saving: L('Saving…', 'Enregistrement…', 'جارٍ الحفظ…'),
    saved: L('Saved', 'Enregistré', 'تم الحفظ'),
    saveFailed: L('Save failed', "Échec de l'enregistrement", 'فشل الحفظ'),
    delete: L('Delete', 'Supprimer', 'حذف'),
    remove: L('Remove', 'Retirer', 'إزالة'),
    close: L('Close', 'Fermer', 'إغلاق'),
    yes: L('Yes', 'Oui', 'نعم'),
    no: L('No', 'Non', 'لا'),
    search: L('Search…', 'Rechercher…', 'بحث…'),
    moveUp: L('Move up', 'Monter', 'تحريك لأعلى'),
    moveDown: L('Move down', 'Descendre', 'تحريك لأسفل'),
    copied: L('Copied', 'Copié', 'تم النسخ'),
    deleted: L('Deleted', 'Supprimé', 'تم الحذف'),
  },

  nav: {
    brand: L('TS2I Admin', 'Admin TS2I', 'لوحة تحكم TS2I'),
    pages: L('Pages', 'Pages', 'الصفحات'),
    media: L('Media', 'Médias', 'الوسائط'),
    settings: L('Settings', 'Paramètres', 'الإعدادات'),
    submissions: L('Submissions', 'Demandes', 'الطلبات'),
    projects: L('Projects', 'Réalisations', 'الإنجازات'),
    viewSite: L('View site', 'Voir le site', 'عرض الموقع'),
    signOut: L('Sign out', 'Se déconnecter', 'تسجيل الخروج'),
    interfaceLanguage: L('Interface language', "Langue de l'interface", 'لغة الواجهة'),
    menu: L('Menu', 'Menu', 'القائمة'),
  },

  login: {
    title: L('Admin sign in', 'Connexion administrateur', 'تسجيل دخول المشرف'),
    subtitle: L(
      'TS2I — website content management',
      'TS2I — gestion du contenu du site',
      'TS2I — إدارة محتوى الموقع',
    ),
    email: L('Email', 'Email', 'البريد الإلكتروني'),
    password: L('Password', 'Mot de passe', 'كلمة المرور'),
    invalid: L(
      'Invalid email or password.',
      'Email ou mot de passe invalide.',
      'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    ),
    signIn: L('Sign in', 'Se connecter', 'تسجيل الدخول'),
    signingIn: L('Signing in…', 'Connexion…', 'جارٍ تسجيل الدخول…'),
  },

  pages: {
    title: L('Pages', 'Pages', 'الصفحات'),
    subtitle: L(
      'Edit the content of each page of the website.',
      'Modifiez le contenu de chaque page du site.',
      'حرّر محتوى كل صفحة من صفحات الموقع.',
    ),
    sectionsCount: L('sections', 'sections', 'أقسام'),
    editContent: L('Edit content', 'Modifier le contenu', 'تحرير المحتوى'),
    published: L('Published', 'Publiée', 'منشورة'),
    draft: L('Draft', 'Brouillon', 'مسودة'),
  },

  media: {
    title: L('Media library', 'Médiathèque', 'مكتبة الوسائط'),
    subtitle: L(
      'Upload images, then choose them from any section’s image field.',
      'Téléversez des images, puis sélectionnez-les depuis le champ image d’une section.',
      'ارفع الصور، ثم اخترها من حقل الصورة في أي قسم.',
    ),
    upload: L('+ Upload image', '+ Téléverser une image', '+ رفع صورة'),
    uploading: L('Uploading…', 'Téléversement…', 'جارٍ الرفع…'),
    empty: L(
      'No media yet. Upload your first image — it will be available to every page section.',
      'Aucun média. Téléversez votre première image — elle sera disponible dans toutes les sections.',
      'لا توجد وسائط بعد. ارفع أول صورة — ستكون متاحة لكل أقسام الصفحات.',
    ),
    copyPath: L('Copy path', 'Copier le chemin', 'نسخ المسار'),
    uploadFailed: L('Upload failed', 'Échec du téléversement', 'فشل الرفع'),
    confirmDelete: L(
      'Delete this file? Sections still using it will lose their image.',
      'Supprimer ce fichier ? Les sections qui l’utilisent perdront leur image.',
      'حذف هذا الملف؟ ستفقد الأقسام التي تستخدمه صورتها.',
    ),
  },

  projects: {
    title: L('Projects', 'Réalisations', 'الإنجازات'),
    subtitle: L(
      'Your portfolio. Every project here appears on the Projects page and in the showcases of the other pages.',
      'Votre portfolio. Chaque réalisation apparaît sur la page Réalisations et dans les vitrines des autres pages.',
      'معرض أعمالكم. يظهر كل إنجاز في صفحة الإنجازات وفي واجهات الصفحات الأخرى.',
    ),
    add: L('New project', 'Nouvelle réalisation', 'إنجاز جديد'),
    empty: L('No project yet. Add your first one.', 'Aucune réalisation pour le moment. Ajoutez la première.', 'لا توجد إنجازات بعد. أضيفوا أول إنجاز.'),
    featured: L('Featured', 'À la une', 'مميّز'),
    hidden: L('Hidden', 'Masquée', 'مخفي'),
    published: L('Published', 'Publiée', 'منشور'),
    edit: L('Edit', 'Modifier', 'تعديل'),
    back: L('All projects', 'Toutes les réalisations', 'كل الإنجازات'),
    viewLive: L('View the public page', 'Voir la page publique', 'عرض الصفحة العامة'),
    newTitle: L('New project', 'Nouvelle réalisation', 'إنجاز جديد'),
    createHint: L(
      'Give it a title, then fill in the rest. Its web address is made from the French title and does not change afterwards.',
      'Donnez-lui un titre, puis complétez le reste. Son adresse web est tirée du titre français et ne change plus ensuite.',
      'أعطوه عنوانًا ثم أكملوا البقية. يُنشأ عنوانه على الويب من العنوان الفرنسي ولا يتغيّر بعد ذلك.',
    ),
    create: L('Create the project', 'Créer la réalisation', 'إنشاء الإنجاز'),
    confirmDelete: L('Delete this project permanently?', 'Supprimer définitivement cette réalisation ?', 'حذف هذا الإنجاز نهائيًا؟'),
    titleRequired: L('A French title is required.', 'Un titre en français est obligatoire.', 'العنوان بالفرنسية مطلوب.'),
    slugTaken: L('Another project already has this title.', 'Une autre réalisation porte déjà ce titre.', 'هناك إنجاز آخر يحمل هذا العنوان.'),
  },

  submissions: {
    title: L('Submissions', 'Demandes', 'الطلبات'),
    subtitle: L(
      'Contact messages and quote requests.',
      'Messages de contact et demandes de devis.',
      'رسائل التواصل وطلبات عروض الأسعار.',
    ),
    new: L('new', 'nouveau(x)', 'جديدة'),
    all: L('All', 'Toutes', 'الكل'),
    contact: L('Contact', 'Contact', 'تواصل'),
    quote: L('Quote request', 'Demande de devis', 'طلب عرض سعر'),
    empty: L('No submissions yet.', 'Aucune demande pour le moment.', 'لا توجد طلبات بعد.'),
    language: L('language', 'langue', 'اللغة'),
    archive: L('Archive', 'Archiver', 'أرشفة'),
    confirmDelete: L(
      'Delete this submission permanently?',
      'Supprimer définitivement cette demande ?',
      'حذف هذا الطلب نهائيًا؟'),
    statusNew: L('New', 'Nouveau', 'جديد'),
    statusRead: L('Read', 'Lu', 'مقروء'),
    statusArchived: L('Archived', 'Archivé', 'مؤرشف'),
  },

  editor: {
    allPages: L('All pages', 'Toutes les pages', 'كل الصفحات'),
    viewLivePage: L('View live page', 'Voir la page en ligne', 'عرض الصفحة المنشورة'),
    pageDetails: L('Page details & SEO', 'Détails de la page et SEO', 'تفاصيل الصفحة و SEO'),
    saveDetails: L('Save details', 'Enregistrer les détails', 'حفظ التفاصيل'),
    sections: L('Sections', 'Sections', 'الأقسام'),
    addSection: L('+ Add a section', '+ Ajouter une section', '+ إضافة قسم'),
    chooseLayout: L('Choose a layout', 'Choisissez une mise en page', 'اختر تخطيطًا'),
    addHint: L(
      'Each thumbnail shows how the section is arranged on the page. It will be added at the end, where you can fill it in and preview it.',
      'Chaque miniature montre la disposition de la section sur la page. Elle sera ajoutée à la fin, où vous pourrez la remplir et la prévisualiser.',
      'كل مصغّرة تُظهر ترتيب القسم داخل الصفحة. سيُضاف في النهاية حيث يمكنك تعبئته ومعاينته.',
    ),
    hidden: L('hidden', 'masquée', 'مخفي'),
    unsaved: L('unsaved changes', 'modifications non enregistrées', 'تغييرات غير محفوظة'),
    hide: L('Hide', 'Masquer', 'إخفاء'),
    show: L('Show', 'Afficher', 'إظهار'),
    discard: L('Discard', 'Annuler', 'تجاهل'),
    editContent: L('Edit content', 'Modifier le contenu', 'تحرير المحتوى'),
    noSections: L(
      'This page has no sections yet. Use “Add a section” above to start.',
      'Cette page n’a encore aucune section. Utilisez « Ajouter une section » ci-dessus pour commencer.',
      'لا تحتوي هذه الصفحة على أقسام بعد. استخدم «إضافة قسم» أعلاه للبدء.',
    ),
    confirmDeleteSection: L(
      'Delete this section? This cannot be undone.',
      'Supprimer cette section ? Cette action est irréversible.',
      'حذف هذا القسم؟ لا يمكن التراجع عن ذلك.',
    ),
    sectionAdded: L('Section added', 'Section ajoutée', 'تمت إضافة القسم'),
    sectionDeleted: L('Section deleted', 'Section supprimée', 'تم حذف القسم'),
    orderSaved: L('Order saved', 'Ordre enregistré', 'تم حفظ الترتيب'),
    // Accordion chrome: sections are collapsed until an editor opens one.
    open: L('Open', 'Ouvrir', 'فتح'),
    collapse: L('Close', 'Replier', 'طي'),
    moreActions: L('More actions', 'Plus d’actions', 'إجراءات أخرى'),
    empty: L('empty', 'vide', 'فارغ'),
    expandHint: L(
      'Tap a section to edit it.',
      'Touchez une section pour la modifier.',
      'انقر على قسم لتحريره.',
    ),
  },

  picker: {
    selected: L('Selected:', 'Sélectionné :', 'المحدد:'),
    hint: L(
      'Pick a layout above to add it to the end of the page.',
      'Choisissez une mise en page ci-dessus pour l’ajouter à la fin de la page.',
      'اختر تخطيطًا أعلاه لإضافته إلى نهاية الصفحة.',
    ),
    add: L('+ Add this section', '+ Ajouter cette section', '+ إضافة هذا القسم'),
    all: L('All', 'Toutes', 'الكل'),
  },

  preview: {
    title: L('Live preview', 'Aperçu en direct', 'معاينة مباشرة'),
    zoomIn: L('Zoom in', 'Zoom avant', 'تكبير'),
    zoomOut: L('Zoom out', 'Zoom arrière', 'تصغير'),
    fit: L('Fit', 'Ajuster', 'ملاءمة'),
  },

  fields: {
    addItem: L('+ Add item', '+ Ajouter un élément', '+ إضافة عنصر'),
    customLink: L(
      'Custom / external link…',
      'Lien personnalisé / externe…',
      'رابط مخصص / خارجي…',
    ),
  },

  imagePicker: {
    noImage: L('No image', 'Aucune image', 'لا توجد صورة'),
    noVideo: L('No video', 'Aucune vidéo', 'لا يوجد فيديو'),
    linkedVideo: L('Linked video', 'Vidéo liée', 'فيديو مرتبط'),
    videoFile: L('Video file', 'Fichier vidéo', 'ملف فيديو'),
    changeImage: L('Change image', 'Changer l’image', 'تغيير الصورة'),
    changeVideo: L('Change video', 'Changer la vidéo', 'تغيير الفيديو'),
    chooseImage: L('Choose image', 'Choisir une image', 'اختر صورة'),
    chooseVideo: L('Choose video', 'Choisir une vidéo', 'اختر فيديو'),
    nothingSelected: L('Nothing selected', 'Rien de sélectionné', 'لم يتم اختيار شيء'),
    modalImage: L('Choose an image', 'Choisir une image', 'اختر صورة'),
    modalVideo: L('Choose a video', 'Choisir une vidéo', 'اختر فيديو'),
    sitePhotos: L('Site photos', 'Photos du site', 'صور الموقع'),
    myUploads: L('My uploads', 'Mes téléversements', 'ملفاتي المرفوعة'),
    uploadNew: L('↑ Upload new', '↑ Téléverser', '↑ رفع ملف'),
    orPasteLink: L(
      '…or paste a YouTube / Vimeo link',
      '…ou collez un lien YouTube / Vimeo',
      '…أو الصق رابط YouTube / Vimeo',
    ),
    useLink: L('Use link', 'Utiliser le lien', 'استخدام الرابط'),
    noMatch: L('Nothing matches', 'Aucun résultat pour', 'لا توجد نتائج لـ'),
    noVideos: L(
      'No videos uploaded yet — upload one above or paste a link.',
      'Aucune vidéo téléversée — téléversez-en une ci-dessus ou collez un lien.',
      'لم يتم رفع أي فيديو بعد — ارفع واحدًا أعلاه أو الصق رابطًا.',
    ),
    noUploads: L(
      'You haven’t uploaded any images yet. Use “Upload new” above.',
      'Vous n’avez encore téléversé aucune image. Utilisez « Téléverser » ci-dessus.',
      'لم ترفع أي صور بعد. استخدم «رفع ملف» أعلاه.',
    ),
    noSitePhotos: L('No site photos found.', 'Aucune photo du site trouvée.', 'لم يتم العثور على صور للموقع.'),
    badLink: L(
      'Enter a full link starting with https://',
      'Saisissez un lien complet commençant par https://',
      'أدخل رابطًا كاملًا يبدأ بـ https://',
    ),
    uploadFailed: L(
      'Upload failed. Use a file under 10 MB.',
      'Échec du téléversement. Utilisez un fichier de moins de 10 Mo.',
      'فشل الرفع. استخدم ملفًا أصغر من 10 ميغابايت.',
    ),
  },

  settings: {
    title: L('Site settings', 'Paramètres du site', 'إعدادات الموقع'),
    subtitle: L(
      'Global content shared across every page — header, footer, contact details and social links.',
      'Contenu global partagé par toutes les pages — en-tête, pied de page, coordonnées et réseaux sociaux.',
      'محتوى عام مشترك بين كل الصفحات — الترويسة والتذييل وبيانات التواصل وروابط التواصل الاجتماعي.',
    ),
    expandAll: L('Expand all', 'Tout déplier', 'توسيع الكل'),
    collapseAll: L('Collapse all', 'Tout replier', 'طي الكل'),
    expandSection: L('Expand section', 'Déplier la section', 'توسيع القسم'),
    collapseSection: L('Collapse section', 'Replier la section', 'طي القسم'),
    languagesHint: L(
      'Switch a language off to hide it from visitors: it leaves the language menu and the sitemap, and its pages open in the default language instead. Its content is kept, and you can still edit and preview it here, so switching it back on restores everything.',
      'Désactivez une langue pour la masquer aux visiteurs : elle disparaît du sélecteur de langue et du plan du site, et ses pages s’ouvrent dans la langue par défaut. Son contenu est conservé, et vous pouvez toujours le modifier et le prévisualiser ici : la réactiver remet tout en ligne.',
      'أوقف لغة لإخفائها عن الزوار: تختفي من قائمة اللغات ومن خريطة الموقع، وتُفتح صفحاتها باللغة الافتراضية بدلًا منها. يبقى محتواها محفوظًا ويمكنك تعديله ومعاينته هنا، وإعادة تفعيلها تُعيد كل شيء كما كان.',
    ),
    defaultLanguage: L('Default', 'Par défaut', 'افتراضية'),
    languageOn: L(
      'On: shown on the site and in the language menu.',
      'Active : affichée sur le site et dans le sélecteur de langue.',
      'مفعّلة: تظهر في الموقع وفي قائمة اللغات.',
    ),
    languageOff: L('Off: hidden from visitors.', 'Désactivée : masquée aux visiteurs.', 'متوقفة: مخفية عن الزوار.'),
    languageIsDefault: L(
      'On, and the language visitors arrive in. To switch it off, make another language the default first.',
      'Active, et langue d’arrivée des visiteurs. Pour la désactiver, choisissez d’abord une autre langue par défaut.',
      'مفعّلة، وهي اللغة التي يصل بها الزوار. لإيقافها، اختر لغة افتراضية أخرى أولًا.',
    ),
  },

  /** Friendly headings for each settings group (the keys are storage names). */
  settingsGroups: {
    identity: {
      title: L('Company identity', 'Identité de l’entreprise', 'هوية الشركة'),
      description: L(
        'Company name, legal name, tagline and logo.',
        'Nom de l’entreprise, raison sociale, slogan et logo.',
        'اسم الشركة والاسم التجاري والشعار النصي والشعار.',
      ),
    },
    localization: {
      title: L('Languages', 'Langues', 'اللغات'),
      description: L(
        'Which languages visitors can use, and the one they arrive in.',
        'Les langues proposées aux visiteurs, et celle dans laquelle ils arrivent.',
        'اللغات المتاحة للزوار، واللغة التي يصلون بها.',
      ),
    },
    navigation: {
      title: L('Main menu', 'Menu principal', 'القائمة الرئيسية'),
      description: L(
        'Menu labels and the header call-to-action.',
        'Libellés du menu et bouton d’action de l’en-tête.',
        'تسميات القائمة وزر الدعوة إلى الإجراء في الترويسة.',
      ),
    },
    contact: {
      title: L('Contact details', 'Coordonnées', 'بيانات التواصل'),
      description: L(
        'Address, phones, emails, WhatsApp, hours and map coordinates.',
        'Adresse, téléphones, emails, WhatsApp, horaires et coordonnées de la carte.',
        'العنوان والهواتف والبريد الإلكتروني وواتساب والأوقات وإحداثيات الخريطة.',
      ),
    },
    social: {
      title: L('Social media', 'Réseaux sociaux', 'وسائل التواصل الاجتماعي'),
      description: L(
        'Social media profile links (leave blank to hide an icon).',
        'Liens vers les profils sociaux (laisser vide pour masquer une icône).',
        'روابط حسابات التواصل الاجتماعي (اتركه فارغًا لإخفاء الأيقونة).',
      ),
    },
    footer: {
      title: L('Footer', 'Pied de page', 'تذييل الصفحة'),
      description: L(
        'Footer about text and copyright line ({year} is replaced by the current year).',
        'Texte de présentation et ligne de copyright du pied de page ({year} devient l’année en cours).',
        'نص التعريف وسطر حقوق النشر في التذييل (يُستبدل {year} بالسنة الحالية).',
      ),
    },
  } as Record<string, { title: LocalizedString; description: LocalizedString }>,
};

/**
 * Human labels for content field names, so the recursive field editor shows
 * "Background image" rather than the raw JSON key — in all three languages.
 * Unlisted keys fall back to a de-camel-cased version of the key itself.
 */
export const FIELD_LABELS: Record<string, LocalizedString> = {
  // Common section fields
  title: L('Title', 'Titre', 'العنوان'),
  subtitle: L('Subtitle', 'Sous-titre', 'العنوان الفرعي'),
  body: L('Body text', 'Texte', 'النص'),
  text: L('Text', 'Texte', 'النص'),
  note: L('Note', 'Note', 'ملاحظة'),
  description: L('Description', 'Description', 'الوصف'),
  caption: L('Caption', 'Légende', 'التعليق'),
  category: L('Category', 'Catégorie', 'الفئة'),
  label: L('Label', 'Libellé', 'التسمية'),
  name: L('Name', 'Nom', 'الاسم'),
  value: L('Value', 'Valeur', 'القيمة'),
  items: L('Items', 'Éléments', 'العناصر'),
  steps: L('Steps', 'Étapes', 'الخطوات'),
  rows: L('Rows', 'Lignes', 'الصفوف'),
  icon: L('Icon', 'Icône', 'الأيقونة'),
  type: L('Type', 'Type', 'النوع'),

  // Media
  image: L('Image', 'Image', 'الصورة'),
  ogImage: L('Social sharing image', 'Image de partage social', 'صورة المشاركة الاجتماعية'),
  logoPath: L('Logo', 'Logo', 'الشعار'),
  faviconPath: L('Favicon', 'Favicon', 'أيقونة الموقع'),

  // Layout
  imageSide: L('Image position', 'Position de l’image', 'موضع الصورة'),

  // Calls to action
  primaryCta: L('Main button', 'Bouton principal', 'الزر الرئيسي'),
  secondaryCta: L('Secondary button', 'Bouton secondaire', 'الزر الثانوي'),
  href: L('Destination', 'Destination', 'الوجهة'),
  ctaLabel: L('Button label', 'Libellé du bouton', 'تسمية الزر'),
  ctaHref: L('Button destination', 'Destination du bouton', 'وجهة الزر'),

  // FAQ
  q: L('Question', 'Question', 'السؤال'),
  a: L('Answer', 'Réponse', 'الإجابة'),

  // Contact
  address: L('Address', 'Adresse', 'العنوان'),
  phones: L('Phone numbers', 'Numéros de téléphone', 'أرقام الهاتف'),
  emails: L('Email addresses', 'Adresses email', 'عناوين البريد الإلكتروني'),
  whatsapp: L('WhatsApp number', 'Numéro WhatsApp', 'رقم واتساب'),
  hours: L('Opening hours', 'Horaires d’ouverture', 'ساعات العمل'),
  showMap: L('Show the map', 'Afficher la carte', 'إظهار الخريطة'),
  mapLat: L('Map latitude', 'Latitude de la carte', 'خط عرض الخريطة'),
  mapLng: L('Map longitude', 'Longitude de la carte', 'خط طول الخريطة'),
  mapEmbedUrl: L('Map embed link', 'Lien d’intégration de la carte', 'رابط تضمين الخريطة'),

  // Identity / footer / social
  shortName: L('Short name', 'Nom court', 'الاسم المختصر'),
  tagline: L('Tagline', 'Slogan', 'الشعار النصي'),
  about: L('About text', 'Texte de présentation', 'نص التعريف'),
  copyright: L('Copyright', 'Copyright', 'حقوق النشر'),
  facebook: L('Facebook', 'Facebook', 'فيسبوك'),
  instagram: L('Instagram', 'Instagram', 'إنستغرام'),
  youtube: L('YouTube', 'YouTube', 'يوتيوب'),
  linkedin: L('LinkedIn', 'LinkedIn', 'لينكدإن'),

  // TS2I sections
  intro: L('Introduction', 'Introduction', 'المقدّمة'),
  readout: L('Key facts under the hero', 'Repères sous la bannière', 'معلومات أسفل اللافتة'),
  summary: L('Summary', 'Résumé', 'الملخّص'),
  bullets: L('Bullet points', 'Points clés', 'نقاط رئيسية'),
  tone: L('Background', 'Fond', 'الخلفية'),
  secondaryLabel: L('Second button label', 'Libellé du second bouton', 'تسمية الزر الثاني'),
  secondaryHref: L('Second button destination', 'Destination du second bouton', 'وجهة الزر الثاني'),
  swatch: L('Material sample', 'Échantillon de matière', 'عيّنة المادة'),
  material: L('Material', 'Matière', 'المادة'),
  cut: L('Cutting', 'Découpe', 'القصّ'),
  engrave: L('Engraving', 'Gravure', 'النقش'),
  uses: L('Typical uses', 'Applications', 'الاستخدامات'),
  trade: L('Trade shown', 'Métier affiché', 'المهنة المعروضة'),
  featuredOnly: L('Only featured projects', 'Seulement les réalisations à la une', 'الإنجازات المميّزة فقط'),
  limit: L('How many (0 = all)', 'Combien (0 = toutes)', 'العدد (0 = الكل)'),
  showFilters: L('Show trade filters', 'Afficher les filtres par métier', 'إظهار مرشّحات المهن'),
  formTitle: L('Form title', 'Titre du formulaire', 'عنوان النموذج'),
  legalName: L('Legal name', 'Raison sociale', 'الاسم التجاري'),

  // Projects (réalisations)
  sector: L('Client sector', 'Secteur du client', 'قطاع العميل'),
  client: L('Client name (leave empty if confidential)', 'Nom du client (vide si confidentiel)', 'اسم العميل (اتركوه فارغًا إن كان سرّيًا)'),
  year: L('Year (0 = hidden)', 'Année (0 = masquée)', 'السنة (0 = مخفية)'),
  challenge: L('The need', 'Le besoin', 'الحاجة'),
  solution: L('Our solution', 'Notre solution', 'حلّنا'),
  specs: L('Technical sheet', 'Fiche technique', 'البطاقة التقنية'),
  coverImage: L('Cover photo', 'Photo principale', 'الصورة الرئيسية'),
  gallery: L('More photos', 'Autres photos', 'صور إضافية'),
  featured: L('Featured on the home page', 'À la une sur l’accueil', 'مميّز في الصفحة الرئيسية'),
  isPublished: L('Visible on the site', 'Visible sur le site', 'ظاهر على الموقع'),

  // Page meta
  seo: L('Search engine listing', 'Référencement', 'ظهور الصفحة في محركات البحث'),
  status: L('Status', 'Statut', 'الحالة'),
};

/**
 * Labels for the fields of a contact / quote submission — these keys come from
 * the public form (shared/quote-form), not from page content.
 */
export const SUBMISSION_FIELD_LABELS: Record<string, LocalizedString> = {
  name: L('Full name', 'Nom complet', 'الاسم الكامل'),
  company: L('Company', 'Société', 'الشركة'),
  email: L('Email address', 'Adresse email', 'البريد الإلكتروني'),
  phone: L('Phone number', 'Numéro de téléphone', 'رقم الهاتف'),
  need: L('Need', 'Besoin', 'الحاجة'),
  deadline: L('Target date', 'Délai souhaité', 'الأجل المطلوب'),
  message: L('Message', 'Message', 'الرسالة'),
};
