/**
 * Site copy for a graphic designer & video editor.
 *
 * Applied to the live site from the admin panel ("Content" tab → apply), so
 * it is written to Firestore by the signed-in owner. It only states what the
 * owner offers; it does not invent clients, awards, numbers or tool skills.
 * Names, photos, contact details, stats, projects and reviews are untouched.
 */
import type { Service, SiteConfig, Skill } from './types';

export const DESIGNER_CONFIG_TEXT: Partial<SiteConfig> = {
  professionAr: 'مصمم جرافيك ومونتير',
  professionEn: 'Graphic Designer & Video Editor',
  heroTextAr: 'تصاميم وفيديوهات تروي قصتك',
  heroTextEn: 'Designs and videos that tell your story',
  heroSubAr: 'هويات بصرية وتصاميم للسوشيال ميديا، ومونتاج احترافي للبرومو والإعلانات وتغطيات الفعاليات والريلز.',
  heroSubEn: 'Brand identities and social media design, plus professional editing for promos, commercials, event highlights and reels.',
  aboutTextAr:
    'أنا مالك أحمد (مالك لوجيك)، مصمم جرافيك ومونتير من أبها. أصمّم الهويات البصرية وتصاميم السوشيال ميديا، وأحوّل اللقطات الخام إلى فيديوهات برومو وإعلانات وتغطيات فعاليات وريلز بإيقاع يشدّ المشاهد من أول ثانية. هدفي في كل عمل أن تخدم الصورة والحركة رسالتك وتصل بها إلى جمهورك بوضوح.',
  aboutTextEn:
    "I'm Malek Ahmed (Malek Logic), a graphic designer and video editor based in Abha. I design brand identities and social media content, and turn raw footage into promos, commercials, event highlights and reels with a rhythm that holds attention from the first second. In every project, the visuals and the motion are there to carry your message to your audience.",
  resumeSummaryAr:
    'مصمم جرافيك ومونتير، أعمل على الهويات البصرية وتصاميم السوشيال ميديا ومونتاج البرومو والإعلانات وتغطيات الفعاليات والمحتوى القصير.',
  resumeSummaryEn:
    'Graphic designer and video editor working on brand identities, social media design, and editing promos, commercials, event highlights and short-form content.',
  aiCustomPromptAr: 'مستشار مالك الإبداعي: صف فكرة الفيديو أو التصميم وسأقترح عليك الأسلوب والخطوات.',
  aiCustomPromptEn: "Malek's creative advisor: describe your video or design idea and get a suggested style and plan.",
};

const process = {
  video: {
    ar: ['استلام المواد وفهم الهدف والجمهور', 'مسودة أولى للمونتاج والإيقاع والموسيقى', 'تعديلات حسب ملاحظاتك', 'تسليم نسخ جاهزة للنشر بالمقاسات المطلوبة'],
    en: ['Brief, footage and audience', 'First cut: pacing, music and story', 'Revisions from your feedback', 'Publish-ready exports in the formats you need'],
  },
  design: {
    ar: ['فهم النشاط والجمهور والمنافسين', 'أفكار واتجاهات بصرية أولية', 'تطوير الاتجاه المختار وتعديله', 'تسليم الملفات النهائية بكل الصيغ'],
    en: ['Understand the business, audience and market', 'Initial concepts and visual directions', 'Refine the chosen direction', 'Final files in every format you need'],
  },
};

export const DESIGNER_SERVICES: Service[] = [
  {
    id: 's1',
    icon: 'Film',
    titleAr: 'مونتاج الفيديو',
    titleEn: 'Video Editing',
    descriptionAr: 'تحويل اللقطات الخام إلى فيديو متماسك بإيقاع مدروس وموسيقى ومؤثرات وتصحيح ألوان يناسب هوية عملك.',
    descriptionEn: 'Turning raw footage into a tight, well-paced video with music, effects and colour grading that fits your brand.',
    categoryAr: 'فيديو',
    categoryEn: 'Video',
    featuresAr: ['مونتاج وقصّ وإيقاع', 'موسيقى ومؤثرات صوتية', 'تصحيح وتلوين الألوان', 'نصوص وترجمة على الفيديو', 'نسخ 16:9 و9:16 و1:1'],
    featuresEn: ['Cutting, pacing and story', 'Music and sound effects', 'Colour correction and grading', 'On-screen text and subtitles', '16:9, 9:16 and 1:1 versions'],
    processAr: process.video.ar,
    processEn: process.video.en,
  },
  {
    id: 's2',
    icon: 'Clapperboard',
    titleAr: 'مونتاج الفعاليات',
    titleEn: 'Event Highlights',
    descriptionAr: 'فيديوهات ملخص للمؤتمرات والمعارض والافتتاحات والمناسبات تنقل أجواء الحدث وأبرز لحظاته.',
    descriptionEn: 'Highlight films for conferences, exhibitions, openings and occasions that capture the atmosphere and key moments.',
    categoryAr: 'فيديو',
    categoryEn: 'Video',
    featuresAr: ['فيديو ملخص للفعالية', 'مقاطع قصيرة للسوشيال ميديا', 'لقاءات وتصريحات مع ترجمة', 'نسخة لشاشات العرض'],
    featuresEn: ['Event highlight film', 'Short social cut-downs', 'Interviews with subtitles', 'Screen-ready version for venues'],
    processAr: process.video.ar,
    processEn: process.video.en,
  },
  {
    id: 's3',
    icon: 'Megaphone',
    titleAr: 'البرومو والإعلانات',
    titleEn: 'Promos & Commercials',
    descriptionAr: 'فيديوهات ترويجية وإعلانية قصيرة ومركّزة للإطلاقات والعروض والحملات، مصممة لتلفت الانتباه وتدفع للتفاعل.',
    descriptionEn: 'Short, focused promo and ad videos for launches, offers and campaigns, built to grab attention and drive action.',
    categoryAr: 'فيديو',
    categoryEn: 'Video',
    featuresAr: ['برومو إطلاق أو افتتاح', 'إعلانات قصيرة للمنصات', 'تيزر وإعلان تشويقي', 'نسخ متعددة المدة'],
    featuresEn: ['Launch and opening promos', 'Short ads for social platforms', 'Teasers', 'Multiple length versions'],
    processAr: process.video.ar,
    processEn: process.video.en,
  },
  {
    id: 's4',
    icon: 'Sparkles',
    titleAr: 'الموشن جرافيك',
    titleEn: 'Motion Graphics',
    descriptionAr: 'تحريك الشعارات والنصوص والعناصر البصرية، وفيديوهات توضيحية تشرح فكرتك ببساطة ووضوح.',
    descriptionEn: 'Animated logos, kinetic type and graphic elements, plus explainer videos that make your idea simple and clear.',
    categoryAr: 'فيديو',
    categoryEn: 'Video',
    featuresAr: ['تحريك الشعار (Logo Reveal)', 'نصوص متحركة', 'فيديو توضيحي', 'عناصر وانتقالات للفيديو'],
    featuresEn: ['Logo reveals', 'Kinetic typography', 'Explainer videos', 'Graphic elements and transitions'],
    processAr: process.video.ar,
    processEn: process.video.en,
  },
  {
    id: 's5',
    icon: 'Palette',
    titleAr: 'الهوية البصرية والشعارات',
    titleEn: 'Brand Identity & Logos',
    descriptionAr: 'شعار وهوية بصرية متكاملة تعكس شخصية علامتك وتمنحها حضوراً ثابتاً في كل مكان تظهر فيه.',
    descriptionEn: 'A logo and complete visual identity that reflects your brand and keeps it consistent everywhere it appears.',
    categoryAr: 'تصميم',
    categoryEn: 'Design',
    featuresAr: ['تصميم الشعار', 'الألوان والخطوط', 'دليل استخدام الهوية', 'المطبوعات والقرطاسية'],
    featuresEn: ['Logo design', 'Colours and typography', 'Brand guidelines', 'Print and stationery'],
    processAr: process.design.ar,
    processEn: process.design.en,
  },
  {
    id: 's6',
    icon: 'Share2',
    titleAr: 'تصاميم السوشيال ميديا',
    titleEn: 'Social Media Design',
    descriptionAr: 'منشورات وستوريز وأغلفة وإعلانات مصممة بهوية موحدة تزيد حضورك وتفاعل جمهورك.',
    descriptionEn: 'Posts, stories, covers and ads in one consistent look that grows your presence and engagement.',
    categoryAr: 'تصميم',
    categoryEn: 'Design',
    featuresAr: ['منشورات وستوريز', 'قوالب قابلة للتكرار', 'أغلفة ولافتات', 'تصاميم إعلانية'],
    featuresEn: ['Posts and stories', 'Reusable templates', 'Covers and banners', 'Ad creatives'],
    processAr: process.design.ar,
    processEn: process.design.en,
  },
];

/** Capabilities without invented proficiency percentages (0 hides the bar). */
export const DESIGNER_SKILLS: Skill[] = [
  { id: 'sk1', nameAr: 'مونتاج الفيديو', nameEn: 'Video editing', percentage: 0, categoryAr: 'الفيديو', categoryEn: 'Video' },
  { id: 'sk2', nameAr: 'الموشن جرافيك', nameEn: 'Motion graphics', percentage: 0, categoryAr: 'الفيديو', categoryEn: 'Video' },
  { id: 'sk3', nameAr: 'تصحيح وتلوين الألوان', nameEn: 'Colour grading', percentage: 0, categoryAr: 'الفيديو', categoryEn: 'Video' },
  { id: 'sk4', nameAr: 'الهوية البصرية والشعارات', nameEn: 'Brand identity & logos', percentage: 0, categoryAr: 'التصميم', categoryEn: 'Design' },
  { id: 'sk5', nameAr: 'تصاميم السوشيال ميديا', nameEn: 'Social media design', percentage: 0, categoryAr: 'التصميم', categoryEn: 'Design' },
  { id: 'sk6', nameAr: 'التصاميم الإعلانية والمطبوعات', nameEn: 'Ad & print design', percentage: 0, categoryAr: 'التصميم', categoryEn: 'Design' },
];
