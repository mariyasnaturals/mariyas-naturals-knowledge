/**
 * Awards and recognition photography — the published set.
 *
 * Every photograph below is an owner-supplied original from the awards Drive
 * folder, described from what is actually visible in the frame. Nothing is
 * captioned as an award the company "won" unless the frame or an accompanying
 * document says so: several images are gift-bag presentations at public events,
 * which is what their captions say.
 *
 * Rules encoded here (see docs/awards/evidence-manifest.md):
 *  - no facial identification and no naming of private individuals;
 *  - no guest is described as a customer, ambassador or endorser;
 *  - event identity comes from readable signage in the frame, never from an
 *    upload timestamp;
 *  - photographs held back (unclear event, watermarked broadcast still, an old
 *    banner carrying an unsupportable superlative) are listed with a reason in
 *    `src/data/evidence-media.json` and are not rendered anywhere.
 */
import type { Locale } from '../i18n';
import assets from './evidence-assets.json';

export type Localized = Readonly<Record<Locale, string>>;

export interface Section {
  id: string;
  heading: Localized;
  body: Localized;
}

export interface GalleryPhoto {
  id: string;
  section: string;
  /** One factual sentence describing what the frame shows. */
  caption: Localized;
  /** Screen-reader description; expands the caption rather than repeating it. */
  alt: Localized;
}

const record = assets.items as readonly {
  id: string;
  naturalWidth: number;
  naturalHeight: number;
  variants: readonly { width: number; height: number; path: string }[];
  full: string;
  thumb: string;
}[];

export const assetById = new Map(record.map((item) => [item.id, item]));

export function photoAsset(id: string) {
  const asset = assetById.get(id);
  if (!asset) throw new Error(`Missing evidence asset: ${id}`);
  return asset;
}

export const sections: readonly Section[] = [
  {
    id: 'achievements',
    heading: {
      en: 'Awards & achievements',
      ml: 'പുരസ്കാരങ്ങളും നേട്ടങ്ങളും',
      hi: 'पुरस्कार और उपलब्धियाँ',
      ta: 'விருதுகள் மற்றும் சாதனைகள்',
      kn: 'ಪ್ರಶಸ್ತಿಗಳು ಮತ್ತು ಸಾಧನೆಗಳು',
    },
    body: {
      en: 'Moments where the family was called to a stage. We describe the object in the frame — a plaque, a memento, a citation — instead of upgrading it into a claim.',
      ml: 'കുടുംബത്തെ വേദിയിലേക്ക് വിളിച്ച ചില നിമിഷങ്ങൾ. ചിത്രത്തിൽ കാണുന്ന വസ്തുവിനെ — ഫലകം, സ്മരണിക, അംഗീകാരപത്രം — അതിന്റെ പേരിൽ തന്നെ വിവരിക്കുന്നു, വലിയൊരു അവകാശവാദമാക്കി മാറ്റുന്നില്ല.',
      hi: 'कुछ ऐसे क्षण जब परिवार को मंच पर बुलाया गया। हम चित्र में जो दिखता है — फलक, स्मृति-चिह्न या प्रशंसा-पत्र — उसी नाम से बताते हैं, उसे बड़ा दावा नहीं बनाते।',
      ta: 'குடும்பம் மேடைக்கு அழைக்கப்பட்ட சில தருணங்கள். படத்தில் இருப்பதை — பட்டயம், நினைவுப் பொருள், பாராட்டுச் சீட்டு — அதன் பெயரிலேயே விவரிக்கிறோம், பெரிய உரிமைக் கூற்றாக மாற்றுவதில்லை.',
      kn: 'ಕುಟುಂಬವನ್ನು ವೇದಿಕೆಗೆ ಕರೆದ ಕೆಲವು ಕ್ಷಣಗಳು. ಚಿತ್ರದಲ್ಲಿರುವುದನ್ನು — ಫಲಕ, ಸ್ಮರಣಿಕೆ, ಅಭಿನಂದನಾ ಪತ್ರ — ಅದರ ಹೆಸರಿನಲ್ಲೇ ವಿವರಿಸುತ್ತೇವೆ, ದೊಡ್ಡ ಪ್ರತಿಪಾದನೆಯಾಗಿ ಬದಲಿಸುವುದಿಲ್ಲ.',
    },
  },
  {
    id: 'nehru-trophy',
    heading: {
      en: 'Nehru Trophy Boat Race moments',
      ml: 'നെഹ്‌റു ട്രോഫി ബോട്ട് ജലോത്സവ നിമിഷങ്ങൾ',
      hi: 'नेहरू ट्रॉफी नौका दौड़ के क्षण',
      ta: 'நேரு டிராபி படகுப் போட்டி தருணங்கள்',
      kn: 'ನೆಹರೂ ಟ್ರೋಫಿ ದೋಣಿ ಪಂದ್ಯದ ಕ್ಷಣಗಳು',
    },
    body: {
      en: 'The 72nd Nehru Trophy Boat Race, as the event signage in these frames reads it. Our jute gift bag travelled into the pavilion; the photographs record the handover, not a sponsorship of the race.',
      ml: 'ചിത്രങ്ങളിലെ സൂചനകൾ അനുസരിച്ച് 72-ാമത് നെഹ്‌റു ട്രോഫി ബോട്ട് ജലോത്സവം. ഞങ്ങളുടെ ചണസഞ്ചി പവലിയനിൽ എത്തി; ചിത്രങ്ങൾ ആ കൈമാറ്റം രേഖപ്പെടുത്തുന്നു; ഇത് ജലോത്സവത്തിന്റെ സ്പോൺസർഷിപ്പ് അല്ല.',
      hi: 'इन चित्रों के साइनेज के अनुसार 72वीं नेहरू ट्रॉफी नौका दौड़। हमारा जूट बैग पवेलियन तक पहुँचा; तस्वीरें उस सौंपने को दर्ज करती हैं, दौड़ की प्रायोजकता को नहीं।',
      ta: 'இந்தப் படங்களின் அடையாளங்களின்படி 72வது நேரு டிராபி படகுப் போட்டி. எங்கள் சணல் பை பவிலியனுக்குச் சென்றது; படங்கள் அந்தக் கையளிப்பைப் பதிவு செய்கின்றன, போட்டியின் விளம்பர ஆதரவை அல்ல.',
      kn: 'ಈ ಚಿತ್ರಗಳಲ್ಲಿನ ಸೂಚನೆಗಳ ಪ್ರಕಾರ 72ನೇ ನೆಹರೂ ಟ್ರೋಫಿ ದೋಣಿ ಪಂದ್ಯ. ನಮ್ಮ ಸೆಣಬಿನ ಚೀಲ ಪೆವಿಲಿಯನ್‌ಗೆ ತಲುಪಿತು; ಚಿತ್ರಗಳು ಆ ಹಸ್ತಾಂತರವನ್ನು ದಾಖಲಿಸುತ್ತವೆ, ಪಂದ್ಯದ ಪ್ರಾಯೋಜಕತ್ವವನ್ನಲ್ಲ.',
    },
  },
  {
    id: 'women-leadership',
    heading: {
      en: 'Women Leadership Conclave & Awards',
      ml: 'വിമെൻ ലീഡർഷിപ്പ് കോൺക്ലേവ് ആൻഡ് അവാർഡ്സ്',
      hi: 'वीमेन लीडरशिप कॉन्क्लेव एंड अवार्ड्स',
      ta: 'வுமன் லீடர்ஷிப் கான்க்ளேவ் அண்ட் அவார்ட்ஸ்',
      kn: 'ವಿಮೆನ್ ಲೀಡರ್‌ಶಿಪ್ ಕಾನ್ಕ್ಲೇವ್ ಅಂಡ್ ಅವಾರ್ಡ್ಸ್',
    },
    body: {
      en: 'The event name is read from the backdrop in the frame. The bag was presented at the conclave; we do not claim the conclave endorsed the brand.',
      ml: 'ചിത്രത്തിലെ പശ്ചാത്തലത്തിൽ നിന്നാണ് പരിപാടിയുടെ പേര് വായിക്കുന്നത്. കോൺക്ലേവിൽ സഞ്ചി സമ്മാനിച്ചു; കോൺക്ലേവ് ബ്രാൻഡിനെ അംഗീകരിച്ചു എന്ന് ഞങ്ങൾ അവകാശപ്പെടുന്നില്ല.',
      hi: 'कार्यक्रम का नाम चित्र की पृष्ठभूमि से पढ़ा गया है। कॉन्क्लेव में बैग भेंट किया गया; हम यह दावा नहीं करते कि कॉन्क्लेव ने ब्रांड का समर्थन किया।',
      ta: 'நிகழ்வின் பெயர் படத்தின் பின்னணியில் இருந்து படிக்கப்படுகிறது. கான்க்ளேவில் பை பரிசாக வழங்கப்பட்டது; கான்க்ளேவ் பிராண்டை ஆதரித்தது என்று நாங்கள் கூறவில்லை.',
      kn: 'ಕಾರ್ಯಕ್ರಮದ ಹೆಸರನ್ನು ಚಿತ್ರದ ಹಿನ್ನೆಲೆಯಿಂದ ಓದಲಾಗಿದೆ. ಕಾನ್ಕ್ಲೇವ್‌ನಲ್ಲಿ ಚೀಲವನ್ನು ನೀಡಲಾಯಿತು; ಕಾನ್ಕ್ಲೇವ್ ಬ್ರಾಂಡ್ ಅನ್ನು ಅನುಮೋದಿಸಿತು ಎಂದು ನಾವು ಹೇಳುವುದಿಲ್ಲ.',
    },
  },
  {
    id: 'international',
    heading: {
      en: 'International congress and recognition',
      ml: 'അന്താരാഷ്ട്ര കോൺഗ്രസും അംഗീകാരവും',
      hi: 'अंतरराष्ट्रीय कांग्रेस और सम्मान',
      ta: 'சர்வதேச மாநாடு மற்றும் அங்கீகாரம்',
      kn: 'ಅಂತಾರಾಷ್ಟ್ರೀಯ ಕಾಂಗ್ರೆಸ್ ಮತ್ತು ಗೌರವ',
    },
    body: {
      en: 'The congress name is taken from the stage backdrop. Participation in an international complementary-medicine congress is not a regulatory approval, a licence or an endorsement, and is not described as one.',
      ml: 'വേദിയുടെ പശ്ചാത്തലത്തിൽ നിന്നാണ് കോൺഗ്രസിന്റെ പേര് എടുക്കുന്നത്. ഒരു അന്താരാഷ്ട്ര കോൺഗ്രസിൽ പങ്കെടുക്കുന്നത് നിയന്ത്രണാനുമതിയോ ലൈസൻസോ അംഗീകാരമോ അല്ല, അതായി വിവരിക്കുന്നുമില്ല.',
      hi: 'कांग्रेस का नाम मंच की पृष्ठभूमि से लिया गया है। किसी अंतरराष्ट्रीय कांग्रेस में भागीदारी नियामक स्वीकृति, लाइसेंस या समर्थन नहीं है, और उसे ऐसा बताया नहीं जाता।',
      ta: 'மாநாட்டின் பெயர் மேடைப் பின்னணியில் இருந்து எடுக்கப்படுகிறது. சர்வதேச மாநாட்டில் பங்கேற்பது ஒழுங்குமுறை அனுமதியோ உரிமமோ ஆதரவோ அல்ல; அதை அப்படி விவரிக்கவும் இல்லை.',
      kn: 'ಕಾಂಗ್ರೆಸ್‌ನ ಹೆಸರನ್ನು ವೇದಿಕೆಯ ಹಿನ್ನೆಲೆಯಿಂದ ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ. ಅಂತಾರಾಷ್ಟ್ರೀಯ ಕಾಂಗ್ರೆಸ್‌ನಲ್ಲಿ ಭಾಗವಹಿಸುವಿಕೆ ನಿಯಂತ್ರಕ ಅನುಮೋದನೆ, ಪರವಾನಗಿ ಅಥವಾ ಬೆಂಬಲವಲ್ಲ; ಅದನ್ನು ಹಾಗೆ ವಿವರಿಸುವುದೂ ಇಲ್ಲ.',
    },
  },
  {
    id: 'presentations',
    heading: {
      en: 'Product presentations and special moments',
      ml: 'ഉൽപ്പന്ന സമർപ്പണങ്ങളും പ്രത്യേക നിമിഷങ്ങളും',
      hi: 'उत्पाद भेंट और विशेष क्षण',
      ta: 'தயாரிப்பு வழங்கல்கள் மற்றும் சிறப்புத் தருணங்கள்',
      kn: 'ಉತ್ಪನ್ನ ಅರ್ಪಣೆಗಳು ಮತ್ತು ವಿಶೇಷ ಕ್ಷಣಗಳು',
    },
    body: {
      en: 'Gift presentations of our jute bag and care sets. A person holding our bag is a person holding our bag — never a testimonial, a customer or an ambassador.',
      ml: 'ഞങ്ങളുടെ ചണസഞ്ചിയും കെയർ സെറ്റുകളും സമ്മാനിക്കുന്ന ചിത്രങ്ങൾ. ഞങ്ങളുടെ സഞ്ചി പിടിക്കുന്ന ഒരാൾ സഞ്ചി പിടിക്കുന്ന ഒരാൾ മാത്രമാണ് — ഒരിക്കലും സാക്ഷ്യപ്പെടുത്തലോ ഉപഭോക്താവോ ബ്രാൻഡ് അംബാസഡറോ അല്ല.',
      hi: 'हमारे जूट बैग और केयर सेट की भेंट के चित्र। हमारा बैग थामे व्यक्ति बस वही है — कभी प्रशंसापत्र, ग्राहक या ब्रांड दूत नहीं।',
      ta: 'எங்கள் சணல் பையும் கேர் செட்டுகளும் பரிசாக வழங்கப்படும் படங்கள். எங்கள் பையை ஏந்துபவர் பையை ஏந்துபவர் மட்டுமே — ஒருபோதும் பாராட்டுரை, வாடிக்கையாளர் அல்லது தூதர் அல்ல.',
      kn: 'ನಮ್ಮ ಸೆಣಬಿನ ಚೀಲ ಮತ್ತು ಕೇರ್ ಸೆಟ್‌ಗಳನ್ನು ನೀಡುವ ಚಿತ್ರಗಳು. ನಮ್ಮ ಚೀಲ ಹಿಡಿದವರು ಚೀಲ ಹಿಡಿದವರಷ್ಟೇ — ಎಂದಿಗೂ ಪ್ರಶಂಸಾಪತ್ರ, ಗ್ರಾಹಕ ಅಥವಾ ಬ್ರಾಂಡ್ ರಾಯಭಾರಿಯಲ್ಲ.',
    },
  },
];

export const photos: readonly GalleryPhoto[] = [
  {
    id: 'awards-nehru-trophy-gift-bag',
    section: 'nehru-trophy',
    caption: {
      en: 'The gift bag handed over in the race pavilion, with the event screens behind.',
      ml: 'ജലോത്സവ പവലിയനിൽ സഞ്ചി കൈമാറുന്നു; പിന്നിൽ പരിപാടിയുടെ സ്ക്രീനുകൾ.',
      hi: 'नौका दौड़ पवेलियन में बैग भेंट करते हुए, पीछे कार्यक्रम की स्क्रीनें।',
      ta: 'படகுப் போட்டி பவிலியனில் பை வழங்கப்படுகிறது; பின்னால் நிகழ்வுத் திரைகள்.',
      kn: 'ದೋಣಿ ಪಂದ್ಯದ ಪೆವಿಲಿಯನ್‌ನಲ್ಲಿ ಚೀಲವನ್ನು ನೀಡಲಾಗುತ್ತಿದೆ; ಹಿಂದೆ ಕಾರ್ಯಕ್ರಮದ ಪರದೆಗಳು.',
    },
    alt: {
      en: 'Two guests in white holding a printed Mariyas Naturals jute bag inside the race pavilion, event branding visible above them.',
      ml: 'വെള്ള വസ്ത്രത്തിലുള്ള രണ്ട് അതിഥികൾ ജലോത്സവ പവലിയനിൽ മരിയാസ് നാച്ചുറൽസ് ചണസഞ്ചി പിടിക്കുന്നു; മുകളിൽ പരിപാടിയുടെ ബ്രാൻഡിംഗ്.',
      hi: 'सफ़ेद कपड़ों में दो अतिथि नौका दौड़ पवेलियन में मारियास नैचुरल्स का जूट बैग थामे हैं, ऊपर कार्यक्रम की ब्रांडिंग दिखती है।',
      ta: 'வெள்ளை உடையில் இரு விருந்தினர்கள் படகுப் போட்டி பவிலியனில் மரியாஸ் நேச்சுரல்ஸ் சணல் பையை ஏந்தியுள்ளனர்; மேலே நிகழ்வின் பிராண்டிங்.',
      kn: 'ಬಿಳಿ ಉಡುಪಿನ ಇಬ್ಬರು ಅತಿಥಿಗಳು ದೋಣಿ ಪಂದ್ಯದ ಪೆವಿಲಿಯನ್‌ನಲ್ಲಿ ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್ ಸೆಣಬಿನ ಚೀಲ ಹಿಡಿದಿದ್ದಾರೆ; ಮೇಲೆ ಕಾರ್ಯಕ್ರಮದ ಬ್ರಾಂಡಿಂಗ್.',
    },
  },
  {
    id: 'awards-nehru-trophy-handover',
    section: 'nehru-trophy',
    caption: {
      en: 'A guest receiving the bag from our team member in the blue shirt.',
      ml: 'നീല ഷർട്ടിലുള്ള ഞങ്ങളുടെ സംഘാംഗത്തിൽ നിന്ന് ഒരു അതിഥി സഞ്ചി സ്വീകരിക്കുന്നു.',
      hi: 'नीली शर्ट में हमारे साथी से एक अतिथि बैग लेते हुए।',
      ta: 'நீலச் சட்டை அணிந்த எங்கள் குழு உறுப்பினரிடம் இருந்து விருந்தினர் பையைப் பெறுகிறார்.',
      kn: 'ನೀಲಿ ಅಂಗಿ ಧರಿಸಿದ ನಮ್ಮ ತಂಡದ ಸದಸ್ಯರಿಂದ ಅತಿಥಿಯೊಬ್ಬರು ಚೀಲವನ್ನು ಸ್ವೀಕರಿಸುತ್ತಿದ್ದಾರೆ.',
    },
    alt: {
      en: 'A woman in a saree holding the Mariyas Naturals bag beside a team member, with the boat-race crowd seated behind them.',
      ml: 'സാരിയിൽ ഒരു വനിത മരിയാസ് നാച്ചുറൽസ് സഞ്ചി പിടിക്കുന്നു; സമീപം സംഘാംഗം; പിന്നിൽ ജലോത്സവ പ്രേക്ഷകർ.',
      hi: 'साड़ी में एक महिला मारियास नैचुरल्स बैग थामे हुए, पास में टीम सदस्य, पीछे नौका दौड़ के दर्शक।',
      ta: 'புடவையில் ஒரு பெண் மரியாஸ் நேச்சுரல்ஸ் பையை ஏந்தியுள்ளார்; அருகில் குழு உறுப்பினர்; பின்னால் படகுப் போட்டி பார்வையாளர்கள்.',
      kn: 'ಸೀರೆಯಲ್ಲಿ ಮಹಿಳೆಯೊಬ್ಬರು ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್ ಚೀಲ ಹಿಡಿದಿದ್ದಾರೆ; ಪಕ್ಕದಲ್ಲಿ ತಂಡದ ಸದಸ್ಯ; ಹಿಂದೆ ದೋಣಿ ಪಂದ್ಯದ ಪ್ರೇಕ್ಷಕರು.',
    },
  },
  {
    id: 'awards-nehru-trophy-bag-closeup',
    section: 'nehru-trophy',
    caption: {
      en: 'A closer frame of the printed jute bag during the handover.',
      ml: 'കൈമാറ്റത്തിനിടെ അച്ചടിച്ച ചണസഞ്ചിയുടെ അടുത്ത ദൃശ്യം.',
      hi: 'सौंपते समय छपे जूट बैग का नज़दीकी दृश्य।',
      ta: 'கையளிப்பின் போது அச்சிடப்பட்ட சணல் பையின் நெருக்கமான பார்வை.',
      kn: 'ಹಸ್ತಾಂತರದ ಸಮಯದಲ್ಲಿ ಮುದ್ರಿತ ಸೆಣಬಿನ ಚೀಲದ ಹತ್ತಿರದ ನೋಟ.',
    },
    alt: {
      en: 'Close-up of the Mariyas Naturals logo and motif printed on the jute bag as two people hold it open.',
      ml: 'ചണസഞ്ചിയിൽ അച്ചടിച്ച മരിയാസ് നാച്ചുറൽസ് ലോഗോയുടെയും ചിത്രത്തിന്റെയും അടുത്ത ദൃശ്യം; രണ്ടുപേർ അത് പിടിച്ചിരിക്കുന്നു.',
      hi: 'जूट बैग पर छपे मारियास नैचुरल्स लोगो और चित्र का नज़दीकी दृश्य, दो लोग उसे थामे हुए।',
      ta: 'சணல் பையில் அச்சிடப்பட்ட மரியாஸ் நேச்சுரல்ஸ் இலட்சினை மற்றும் உருவத்தின் நெருக்கமான பார்வை; இருவர் அதை ஏந்தியுள்ளனர்.',
      kn: 'ಸೆಣಬಿನ ಚೀಲದ ಮೇಲೆ ಮುದ್ರಿತ ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್ ಲಾಂಛನ ಮತ್ತು ಚಿತ್ರದ ಹತ್ತಿರದ ನೋಟ; ಇಬ್ಬರು ಅದನ್ನು ಹಿಡಿದಿದ್ದಾರೆ.',
    },
  },
  {
    id: 'awards-nehru-trophy-pavilion',
    section: 'nehru-trophy',
    caption: {
      en: 'Two guests with the bag in the seating gallery of the pavilion.',
      ml: 'പവലിയന്റെ ഇരിപ്പിട ഗാലറിയിൽ സഞ്ചിയുമായി രണ്ട് അതിഥികൾ.',
      hi: 'पवेलियन की बैठक दीर्घा में बैग के साथ दो अतिथि।',
      ta: 'பவிலியனின் இருக்கை காட்சியறையில் பையுடன் இரு விருந்தினர்கள்.',
      kn: 'ಪೆವಿಲಿಯನ್‌ನ ಆಸನ ಗ್ಯಾಲರಿಯಲ್ಲಿ ಚೀಲದೊಂದಿಗೆ ಇಬ್ಬರು ಅತಿಥಿಗಳು.',
    },
    alt: {
      en: 'Two men standing with the Mariyas Naturals bag, one holding an event pass, with the race crowd behind.',
      ml: 'മരിയാസ് നാച്ചുറൽസ് സഞ്ചിയുമായി രണ്ട് പുരുഷന്മാർ; ഒരാൾ പരിപാടിയുടെ പാസ് പിടിക്കുന്നു; പിന്നിൽ പ്രേക്ഷകർ.',
      hi: 'मारियास नैचुरल्स बैग के साथ दो पुरुष, एक के हाथ में कार्यक्रम का पास, पीछे दौड़ के दर्शक।',
      ta: 'மரியாஸ் நேச்சுரல்ஸ் பையுடன் இரு ஆண்கள்; ஒருவர் நிகழ்வு அனுமதிச் சீட்டை ஏந்தியுள்ளார்; பின்னால் போட்டி பார்வையாளர்கள்.',
      kn: 'ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್ ಚೀಲದೊಂದಿಗೆ ಇಬ್ಬರು ಪುರುಷರು; ಒಬ್ಬರು ಕಾರ್ಯಕ್ರಮದ ಪಾಸ್ ಹಿಡಿದಿದ್ದಾರೆ; ಹಿಂದೆ ಪಂದ್ಯದ ಪ್ರೇಕ್ಷಕರು.',
    },
  },
  {
    id: 'awards-women-leadership-gift-bag',
    section: 'women-leadership',
    caption: {
      en: 'The bag presented in front of the conclave backdrop.',
      ml: 'കോൺക്ലേവ് പശ്ചാത്തലത്തിന് മുന്നിൽ സഞ്ചി സമ്മാനിക്കുന്നു.',
      hi: 'कॉन्क्लेव की पृष्ठभूमि के सामने बैग भेंट करते हुए।',
      ta: 'கான்க்ளேவ் பின்னணிக்கு முன் பை வழங்கப்படுகிறது.',
      kn: 'ಕಾನ್ಕ್ಲೇವ್ ಹಿನ್ನೆಲೆಯ ಮುಂದೆ ಚೀಲವನ್ನು ನೀಡಲಾಗುತ್ತಿದೆ.',
    },
    alt: {
      en: 'Two women in saris holding the Mariyas Naturals jute bag in front of a backdrop reading Women Leadership Conclave & Awards.',
      ml: 'സാരിയിൽ രണ്ട് വനിതകൾ "വിമെൻ ലീഡർഷിപ്പ് കോൺക്ലേവ് ആൻഡ് അവാർഡ്സ്" എന്ന് എഴുതിയ പശ്ചാത്തലത്തിന് മുന്നിൽ മരിയാസ് നാച്ചുറൽസ് ചണസഞ്ചി പിടിക്കുന്നു.',
      hi: 'साड़ी में दो महिलाएँ "वीमेन लीडरशिप कॉन्क्लेव एंड अवार्ड्स" लिखी पृष्ठभूमि के सामने मारियास नैचुरल्स जूट बैग थामे हुए।',
      ta: 'புடவையில் இரு பெண்கள் "வுமன் லீடர்ஷிப் கான்க்ளேவ் அண்ட் அவார்ட்ஸ்" என்று எழுதப்பட்ட பின்னணிக்கு முன் மரியாஸ் நேச்சுரல்ஸ் சணல் பையை ஏந்தியுள்ளனர்.',
      kn: '"ವಿಮೆನ್ ಲೀಡರ್‌ಶಿಪ್ ಕಾನ್ಕ್ಲೇವ್ ಅಂಡ್ ಅವಾರ್ಡ್ಸ್" ಎಂದು ಬರೆದ ಹಿನ್ನೆಲೆಯ ಮುಂದೆ ಸೀರೆಯಲ್ಲಿ ಇಬ್ಬರು ಮಹಿಳೆಯರು ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್ ಸೆಣಬಿನ ಚೀಲ ಹಿಡಿದಿದ್ದಾರೆ.',
    },
  },
  {
    id: 'awards-women-leadership-presentation',
    section: 'women-leadership',
    caption: {
      en: 'A guest at the conclave venue holding the bag with our team member.',
      ml: 'കോൺക്ലേവ് വേദിയിൽ ഞങ്ങളുടെ സംഘാംഗത്തോടൊപ്പം സഞ്ചി പിടിക്കുന്ന അതിഥി.',
      hi: 'कॉन्क्लेव स्थल पर हमारे साथी के साथ बैग थामे एक अतिथि।',
      ta: 'கான்க்ளேவ் இடத்தில் எங்கள் குழு உறுப்பினருடன் பையை ஏந்திய விருந்தினர்.',
      kn: 'ಕಾನ್ಕ್ಲೇವ್ ಸ್ಥಳದಲ್ಲಿ ನಮ್ಮ ತಂಡದ ಸದಸ್ಯರೊಂದಿಗೆ ಚೀಲ ಹಿಡಿದ ಅತಿಥಿ.',
    },
    alt: {
      en: 'Two women posing with the Mariyas Naturals jute bag in a hotel lobby with gold patterned glass behind them.',
      ml: 'സ്വർണ്ണ പാറ്റേണുള്ള ഗ്ലാസിന് മുന്നിൽ, ഹോട്ടൽ ലോബിയിൽ മരിയാസ് നാച്ചുറൽസ് ചണസഞ്ചിയുമായി രണ്ട് വനിതകൾ.',
      hi: 'सुनहरे पैटर्न वाले काँच के सामने होटल लॉबी में मारियास नैचुरल्स जूट बैग के साथ दो महिलाएँ।',
      ta: 'தங்க வடிவமைப்புள்ள கண்ணாடிக்கு முன், விடுதி முன்கூடத்தில் மரியாஸ் நேச்சுரல்ஸ் சணல் பையுடன் இரு பெண்கள்.',
      kn: 'ಚಿನ್ನದ ವಿನ್ಯಾಸದ ಗಾಜಿನ ಮುಂದೆ, ಹೋಟೆಲ್ ಲಾಬಿಯಲ್ಲಿ ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್ ಸೆಣಬಿನ ಚೀಲದೊಂದಿಗೆ ಇಬ್ಬರು ಮಹಿಳೆಯರು.',
    },
  },
  {
    id: 'awards-memento-presentation',
    section: 'achievements',
    caption: {
      en: 'A memento handed over on stage at a public ceremony in Alappuzha.',
      ml: 'ആലപ്പുഴയിലെ ഒരു പൊതു ചടങ്ങിൽ വേദിയിൽ ഒരു സ്മരണിക കൈമാറുന്നു.',
      hi: 'अलप्पुझा के एक सार्वजनिक समारोह में मंच पर एक स्मृति-चिह्न भेंट किया जा रहा है।',
      ta: 'ஆலப்புழாவில் நடந்த பொது விழாவில் மேடையில் ஒரு நினைவுப் பொருள் வழங்கப்படுகிறது.',
      kn: 'ಆಲಪ್ಪುಳದ ಸಾರ್ವಜನಿಕ ಸಮಾರಂಭದಲ್ಲಿ ವೇದಿಕೆಯಲ್ಲಿ ಸ್ಮರಣಿಕೆಯನ್ನು ನೀಡಲಾಗುತ್ತಿದೆ.',
    },
    alt: {
      en: 'A woman in a saree receiving a framed medallion from a man in a checked shirt, with other guests and a traditional lamp beside them.',
      ml: 'ചെക്ക് ഷർട്ടിട്ട ഒരാളിൽ നിന്ന് ഫ്രെയിം ചെയ്ത മെഡലിയൺ സ്വീകരിക്കുന്ന സാരിയിലുള്ള വനിത; സമീപം മറ്റ് അതിഥികളും വിളക്കും.',
      hi: 'चेक शर्ट पहने व्यक्ति से फ्रेम में जड़ा मेडलियन लेती साड़ी में एक महिला, पास में अन्य अतिथि और परंपरागत दीपक।',
      ta: 'செக் சட்டை அணிந்தவரிடம் இருந்து பிரேம் செய்யப்பட்ட பதக்கத்தைப் பெறும் புடவை அணிந்த பெண்; அருகில் பிற விருந்தினர்களும் விளக்கும்.',
      kn: 'ಚೆಕ್ ಅಂಗಿ ಧರಿಸಿದವರಿಂದ ಚೌಕಟ್ಟಿನ ಪದಕವನ್ನು ಸ್ವೀಕರಿಸುತ್ತಿರುವ ಸೀರೆಯ ಮಹಿಳೆ; ಪಕ್ಕದಲ್ಲಿ ಇತರ ಅತಿಥಿಗಳು ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ದೀಪ.',
    },
  },
  {
    id: 'awards-kerala-kaumudi-plaque',
    section: 'achievements',
    caption: {
      en: 'A Kerala Kaumudi plaque presented on stage.',
      ml: 'വേദിയിൽ നൽകിയ ഒരു കേരള കൗമുദി ഫലകം.',
      hi: 'मंच पर भेंट किया गया केरल कौमुदी फलक।',
      ta: 'மேடையில் வழங்கப்பட்ட கேரள கௌமுதி பட்டயம்.',
      kn: 'ವೇದಿಕೆಯಲ್ಲಿ ನೀಡಲಾದ ಕೇರಳ ಕೌಮುದಿ ಫಲಕ.',
    },
    alt: {
      en: 'A large circular plaque on a stand, with the Kerala Kaumudi name on its base and a portrait medallion in the centre, held by two people.',
      ml: 'ബേസിൽ കേരള കൗമുദി എന്ന പേരും മധ്യത്തിൽ ഛായാചിത്രവുമുള്ള വലിയ വൃത്താകൃതിയിലുള്ള ഫലകം രണ്ടുപേർ പിടിക്കുന്നു.',
      hi: 'आधार पर केरल कौमुदी नाम और बीच में तस्वीर वाला बड़ा गोल फलक, दो लोगों के हाथों में।',
      ta: 'அடியில் கேரள கௌமுதி பெயரும் நடுவில் படமும் கொண்ட பெரிய வட்டப் பட்டயம் இரு பேரின் கைகளில்.',
      kn: 'ತಳದಲ್ಲಿ ಕೇರಳ ಕೌಮುದಿ ಹೆಸರು ಮತ್ತು ಮಧ್ಯದಲ್ಲಿ ಭಾವಚಿತ್ರವಿರುವ ದೊಡ್ಡ ವೃತ್ತಾಕಾರದ ಫಲಕ ಇಬ್ಬರ ಕೈಯಲ್ಲಿದೆ.',
    },
  },
  {
    id: 'awards-medicina-alternativa-congress',
    section: 'international',
    caption: {
      en: 'On stage at the International Congress of Integrative Medicine, Medicina Alternativa 2025.',
      ml: 'മെഡിസിന അൾട്ടർനേറ്റീവ 2025 ഇന്റർനാഷണൽ കോൺഗ്രസ് ഓഫ് ഇന്റഗ്രേറ്റീവ് മെഡിസിൻ വേദിയിൽ.',
      hi: 'इंटरनेशनल कांग्रेस ऑफ इंटीग्रेटिव मेडिसिन, मेडिसिना अल्टरनेटिवा 2025 के मंच पर।',
      ta: 'இன்டர்நேஷனல் காங்கிரஸ் ஆஃப் இன்டிகிரேட்டிவ் மெடிசின், மெடிசினா ஆல்டர்நேட்டிவா 2025 மேடையில்.',
      kn: 'ಇಂಟರ್ನ್ಯಾಷನಲ್ ಕಾಂಗ್ರೆಸ್ ಆಫ್ ಇಂಟಿಗ್ರೇಟಿವ್ ಮೆಡಿಸಿನ್, ಮೆಡಿಸಿನಾ ಆಲ್ಟರ್ನೇಟಿವಾ 2025 ವೇದಿಕೆಯಲ್ಲಿ.',
    },
    alt: {
      en: 'Four people in academic gowns on a stage, one handing a scroll to a graduate, with the congress name on the screen behind.',
      ml: 'അക്കാദമിക് ഗൗണിൽ നാലുപേർ വേദിയിൽ; ഒരാൾ ബിരുദധാരിക്ക് സർട്ടിഫിക്കറ്റ് നൽകുന്നു; പിന്നിൽ കോൺഗ്രസിന്റെ പേര്.',
      hi: 'अकादमिक गाउन में चार लोग मंच पर, एक व्यक्ति स्नातक को प्रमाणपत्र देते हुए, पीछे स्क्रीन पर कांग्रेस का नाम।',
      ta: 'கல்விச் சால்வை அணிந்த நால்வர் மேடையில்; ஒருவர் பட்டதாரிக்கு சான்றிதழ் வழங்குகிறார்; பின்னால் திரையில் மாநாட்டின் பெயர்.',
      kn: 'ಶೈಕ್ಷಣಿಕ ನಿಲುವಂಗ ಧರಿಸಿದ ನಾಲ್ವರು ವೇದಿಕೆಯಲ್ಲಿ; ಒಬ್ಬರು ಪದವೀಧರರಿಗೆ ಪ್ರಮಾಣಪತ್ರ ನೀಡುತ್ತಿದ್ದಾರೆ; ಹಿಂದೆ ಪರದೆಯಲ್ಲಿ ಕಾಂಗ್ರೆಸ್ ಹೆಸರು.',
    },
  },
  {
    id: 'awards-gift-bag-presentation',
    section: 'presentations',
    caption: {
      en: 'The jute gift bag presented indoors at an event.',
      ml: 'ഒരു പരിപാടിയിൽ അകത്ത് സമ്മാനിച്ച ചണസഞ്ചി.',
      hi: 'एक कार्यक्रम में भीतर भेंट किया गया जूट बैग।',
      ta: 'ஒரு நிகழ்வில் உள்ளரங்கில் வழங்கப்பட்ட சணல் பை.',
      kn: 'ಕಾರ್ಯಕ್ರಮವೊಂದರಲ್ಲಿ ಒಳಾಂಗಣದಲ್ಲಿ ನೀಡಲಾದ ಸೆಣಬಿನ ಚೀಲ.',
    },
    alt: {
      en: 'Two women in saris holding the Mariyas Naturals jute bag against a plain wall.',
      ml: 'വെറും ചുവരിന് മുന്നിൽ മരിയാസ് നാച്ചുറൽസ് ചണസഞ്ചി പിടിക്കുന്ന രണ്ട് വനിതകൾ.',
      hi: 'सादी दीवार के सामने मारियास नैचुरल्स जूट बैग थामे दो महिलाएँ।',
      ta: 'வெற்று சுவரின் முன் மரியாஸ் நேச்சுரல்ஸ் சணல் பையை ஏந்திய இரு பெண்கள்.',
      kn: 'ಸಾದಾ ಗೋಡೆಯ ಮುಂದೆ ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್ ಸೆಣಬಿನ ಚೀಲ ಹಿಡಿದ ಇಬ್ಬರು ಮಹಿಳೆಯರು.',
    },
  },
];
