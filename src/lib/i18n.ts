/* Tamil (beta) labels. Missing keys fall back to English.
   The dashboard is fully usable in English; Tamil covers navigation,
   module headings and report section titles. */

export type Lang = 'en' | 'ta';

const TA: Record<string, string> = {
  // navigation
  Overview: 'மேலோட்டம்',
  'Crisis Scanner': 'நெருக்கடி ஸ்கேனர்',
  'Dependency Mapper': 'சார்பு வரைபடம்',
  'Recovery Strategies': 'மீட்பு உத்திகள்',
  'Survival Budget': 'பிழைப்பு பட்ஜெட்',
  'Resource Substitution': 'வள மாற்று',
  'Stress Tester': 'அழுத்த சோதனை',
  'Scenario Compare': 'சூழல் ஒப்பீடு',
  'Cost Catalogue': 'செலவு பட்டியல்',
  Reports: 'அறிக்கைகள்',
  Settings: 'அமைப்புகள்',
  'Command centre': 'கட்டளை மையம்',
  'Rules engine active': 'விதி இயந்திரம் இயங்குகிறது',
  'Back to the story': 'கதைக்குத் திரும்பு',
  'Launch demo': 'டெமோவைத் தொடங்கு',

  // module headings
  'Module 01 · Crisis Scanner': 'தொகுதி 01 · நெருக்கடி ஸ்கேனர்',
  'Turn a flooded kitchen into structured facts.':
    'வெள்ளத்தில் சிக்கிய சமையலறையைத் தெளிவான தகவல்களாக மாற்றுங்கள்.',
  'Module 03 · Recovery Strategies': 'தொகுதி 03 · மீட்பு உத்திகள்',
  'Four paths forward. The rules rank them.': 'நான்கு வழிகள். விதிகள் அவற்றை வரிசைப்படுத்துகின்றன.',
  'Module 04 · Survival Budget': 'தொகுதி 04 · பிழைப்பு பட்ஜெட்',
  'Every rupee gets a job.': 'ஒவ்வொரு ரூபாய்க்கும் ஒரு பணி.',
  'Module 07 · Reports': 'தொகுதி 07 · அறிக்கைகள்',
  'A recovery report the owner can act on.': 'உரிமையாளர் பயன்படுத்தக்கூடிய மீட்பு அறிக்கை.',
  'Module 08 · Settings': 'தொகுதி 08 · அமைப்புகள்',
  'Business profile and demo controls.': 'வணிக விவரம் மற்றும் டெமோ கட்டுப்பாடுகள்.',
  'Command centre · Overview': 'கட்டளை மையம் · மேலோட்டம்',

  // new pages
  'Module 09 · Scenario Compare': 'தொகுதி 09 · சூழல் ஒப்பீடு',
  'Two futures, side by side.': 'இரண்டு எதிர்காலங்கள், அருகருகே.',
  'Module 10 · Cost Catalogue': 'தொகுதி 10 · செலவு பட்டியல்',
  'Use your own quotes. The rules respond at once.': 'உங்கள் சொந்த மதிப்பீடுகளைப் பயன்படுத்துங்கள். விதிகள் உடனே மாறும்.',

  // common actions and labels
  'Download .txt': 'உரை அறிக்கையைப் பதிவிறக்கு',
  'Copy summary': 'சுருக்கத்தை நகலெடு',
  'Print / PDF': 'அச்சிடு / PDF',
  'Copy share link': 'இணைப்பை நகலெடு',
  'Reset demo to baseline': 'டெமோவைத் தொடக்க நிலைக்குத் திருப்பு',
  'Save profile': 'சுயவிவரத்தைச் சேமி',
  'Business profile': 'வணிக விவரம்',
  'Display and motion': 'திரை மற்றும் அசைவு',
  'Language': 'மொழி',
  'Current demo state': 'தற்போதைய டெமோ நிலை',
  'Recommendation': 'பரிந்துரை',
  'Est. cost': 'மதிப்பீட்டுச் செலவு',
  'Coverage': 'பயன்பாடு',
  'Strategy': 'உத்தி',
  'Status': 'நிலை',
  'Budget': 'பட்ஜெட்',
  'Active constraints': 'செயலில் உள்ள கட்டுப்பாடுகள்',

  // report sections
  'ALTURA — CRISIS RECOVERY REPORT': 'ALTURA — நெருக்கடி மீட்பு அறிக்கை',
  '01 · Incident': '01 · சம்பவம்',
  '02 · Recommended strategy': '02 · பரிந்துரைக்கப்பட்ட உத்தி',
  '03 · Strategy comparison': '03 · உத்தி ஒப்பீடு',
  '04 · Budget plan': '04 · பட்ஜெட் திட்டம்',
  '05 · Active constraints': '05 · செயலில் உள்ள கட்டுப்பாடுகள்',
  'AI reads. Rules decide. All figures are illustrative sample estimates for a simulated restaurant crisis. Final decisions stay with owners and professionals.':
    'AI படிக்கிறது. விதிகள் முடிவு செய்கின்றன. அனைத்து எண்களும் மாதிரி மதிப்பீடுகள். இறுதி முடிவு உரிமையாளர் மற்றும் நிபுணர்களிடம் உள்ளது.',
};

export function translate(lang: Lang, text: string): string {
  if (lang !== 'ta') return text;
  return TA[text] ?? text;
}

export function tamilLabelCount(): number {
  return Object.keys(TA).length;
}
