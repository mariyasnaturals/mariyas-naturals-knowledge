/**
 * Certifications — one record per published document.
 *
 * Everything here was read off the owner-supplied scan (see
 * docs/certificates/privacy-review.md). Where the document is silent, the record
 * is silent: no validity is claimed past the printed date, no regulator outside
 * Kerala is implied, and no quality or efficacy statement is inferred from a
 * municipal licence, a trade mark or a free sale certificate.
 *
 * Product lists are kept per document, exactly as that document prints them —
 * the 2024 free sale letters list six products, the 2023 UK and UAE letters list
 * five, and the two lists are never merged.
 */
import type { Locale } from '../i18n';

export type Localized = Readonly<Record<Locale, string>>;
export type CountryCode =
  'AU' | 'CA' | 'US' | 'SA' | 'QA' | 'KW' | 'BH' | 'OM' | 'GB' | 'AE';

export interface CertificateDoc {
  id: string;
  group: 'manufacturing' | 'registration' | 'freesale';
  name: Localized;
  /** Issuing body, spelled as the document spells it. */
  issuer: string;
  /** Licence / registration numbers and dates, verbatim. */
  reference: string;
  issuedOn: string;
  expiresOn?: string;
  scope: Localized;
  /** Printed product list, per document. Free sale letters only. */
  products?: readonly string[];
  /** What was masked before publication, in the page language. */
  redaction?: Localized;
  /** The one-line limit of what the paper proves. */
  note?: Localized;
  /** The destination as the letter itself prints it (BAHARIN on the Bahrain letter). */
  printedDestination?: string;
  country?: CountryCode;
}

const SIX_2024 = [
  'MARIYAS HERBAL HAIR CARE OIL',
  'MARIYAS BABY HAIR CARE OIL',
  'MARIYAS BABY MASSAGE OIL',
  'MARIYAS EYE BROW OIL',
  'MARIYAS HERBAL HAIR CREAM',
  'MARIYAS LIP BALM',
] as const;

const FIVE_2023 = [
  'Mariyas Herbal Hair Care Oil',
  'Mariyas Baby Hair Care Oil',
  'Mariyas Eyebrow Oil',
  'Mariyas Herbal Hair Cream',
  'Mariyas Lip Balm',
] as const;

export const countryNames: Readonly<Record<CountryCode, Localized>> = {
  AU: {
    en: 'Australia',
    ml: 'ഓസ്ട്രേലിയ',
    hi: 'ऑस्ट्रेलिया',
    ta: 'ஆஸ்திரேலியா',
    kn: 'ಆಸ್ಟ್ರೇಲಿಯಾ',
  },
  CA: {
    en: 'Canada',
    ml: 'കാനഡ',
    hi: 'कनाडा',
    ta: 'கனடா',
    kn: 'ಕೆನಡಾ',
  },
  US: {
    en: 'United States',
    ml: 'അമേരിക്കൻ ഐക്യനാടുകൾ',
    hi: 'संयुक्त राज्य अमेरिका',
    ta: 'அமெரிக்கா',
    kn: 'ಅಮೆರಿಕ ಸಂಯುಕ್ತ ಸಂಸ್ಥಾನ',
  },
  SA: {
    en: 'Saudi Arabia',
    ml: 'സൗദി അറേബ്യ',
    hi: 'सऊदी अरब',
    ta: 'சவூதி அரேபியா',
    kn: 'ಸೌದಿ ಅರೇಬಿಯಾ',
  },
  QA: {
    en: 'Qatar',
    ml: 'ഖത്തർ',
    hi: 'क़तर',
    ta: 'கத்தார்',
    kn: 'ಖತಾರ್',
  },
  KW: {
    en: 'Kuwait',
    ml: 'കുവൈറ്റ്',
    hi: 'कुवैत',
    ta: 'குவைத்',
    kn: 'ಕುವೈತ್',
  },
  BH: {
    en: 'Bahrain',
    ml: 'ബഹ്‌റൈൻ',
    hi: 'बहरीन',
    ta: 'பஹ்ரைன்',
    kn: 'ಬಹ್ರೇನ್',
  },
  OM: {
    en: 'Oman',
    ml: 'ഒമാൻ',
    hi: 'ओमान',
    ta: 'ஓமன்',
    kn: 'ಒಮಾನ್',
  },
  GB: {
    en: 'United Kingdom',
    ml: 'യുണൈറ്റഡ് കിംഗ്ഡം',
    hi: 'यूनाइटेड किंगडम',
    ta: 'ஐக்கிய இராஜ்ஜியம்',
    kn: 'ಯುನೈಟೆಡ್ ಕಿಂಗ್‌ಡಮ್',
  },
  AE: {
    en: 'United Arab Emirates',
    ml: 'യുണൈറ്റഡ് അറബ് എമിറേറ്റ്സ്',
    hi: 'संयुक्त अरब अमीरात',
    ta: 'ஐக்கிய அரபு எமிரேட்ஸ்',
    kn: 'ಸಂಯುಕ್ತ ಅರಬ್ ಸಂಸ್ಥಾನ',
  },
};

const freeSaleName: Localized = {
  en: 'Free sale certificate — {country}',
  ml: 'ഫ്രീ സെയിൽ സർട്ടിഫിക്കറ്റ് — {country}',
  hi: 'फ्री सेल प्रमाणपत्र — {country}',
  ta: 'ஃப்ரீ சேல் சான்றிதழ் — {country}',
  kn: 'ಫ್ರೀ ಸೇಲ್ ಪ್ರಮಾಣಪತ್ರ — {country}',
};

const freeSaleScope: Localized = {
  en: 'Certifies that the Alappuzha manufacturing unit complies with Schedule T good manufacturing practice and that the {count} products listed on the letter may be manufactured and marketed freely in India, for export to {country}.',
  ml: '{count} ഉൽപ്പന്നങ്ങളുമായി ആലപ്പുഴയിലെ നിർമ്മാണ യൂണിറ്റ് ഷെഡ്യൂൾ ടി ജി.എം.പി. പാലിക്കുന്നു എന്നും, {country}-യിലേക്കുള്ള കയറ്റുമതിക്കായി അവ ഇന്ത്യയിൽ സ്വതന്ത്രമായി നിർമ്മിക്കാനും വിൽക്കാനും അനുവദനീയമാണ് എന്നും സാക്ഷ്യപ്പെടുത്തുന്നു.',
  hi: 'प्रमाणित करता है कि अलप्पुझा की निर्माण इकाई {count} उत्पादों के साथ अनुसूची टी की जीएमपी का पालन करती है और {country} को निर्यात के लिए इन्हें भारत में स्वतंत्र रूप से बनाया और बेचा जा सकता है।',
  ta: '{count} தயாரிப்புகளுடன் ஆலப்புழா உற்பத்தி அலகு அட்டவணை டி ஜிஎம்பி-ஐப் பின்பற்றுகிறது எனவும், {country}-க்கு ஏற்றுமதிக்காக அவற்றை இந்தியாவில் சுதந்திரமாகத் தயாரித்து விற்கலாம் எனவும் சான்றளிக்கிறது.',
  kn: '{count} ಉತ್ಪನ್ನಗಳೊಂದಿಗೆ ಆಲಪ್ಪುಳದ ಉತ್ಪಾದನಾ ಘಟಕವು ಶೆಡ್ಯೂಲ್ ಟಿ ಜಿಎಂಪಿ ಅನುಸರಿಸುತ್ತದೆ ಎಂದೂ, {country} ಗೆ ರಫ್ತಿಗಾಗಿ ಅವನ್ನು ಭಾರತದಲ್ಲಿ ಮುಕ್ತವಾಗಿ ತಯಾರಿಸಿ ಮಾರಾಟ ಮಾಡಬಹುದು ಎಂದೂ ಪ್ರಮಾಣೀಕರಿಸುತ್ತದೆ.',
};

const freeSaleNote: Localized = {
  en: 'Issued by Kerala’s drugs control authority. It is not an approval, registration or licence from the regulator of {country}, and it says nothing about efficacy or current availability there.',
  ml: 'കേരള ഡ്രഗ്സ് കൺട്രോൾ അധികാരിയാണ് ഇത് നൽകിയത്. {country}-യിലെ നിയന്ത്രണ അധികാരിയുടെ അനുമതിയോ രജിസ്ട്രേഷനോ ലൈസൻസോ ഇതല്ല; അവിടെയുള്ള ഫലപ്രാപ്തിയെക്കുറിച്ചോ ഇപ്പോഴത്തെ ലഭ്യതയെക്കുറിച്ചോ ഇത് ഒന്നും പറയുന്നില്ല.',
  hi: 'यह केरल के औषधि नियंत्रण प्राधिकारी द्वारा जारी है। यह {country} के नियामक की स्वीकृति, पंजीकरण या लाइसेंस नहीं है, और वहाँ की प्रभावशीलता या वर्तमान उपलब्धता के बारे में कुछ नहीं कहता।',
  ta: 'இது கேரள மருந்துக் கட்டுப்பாட்டு அதிகாரியால் வழங்கப்பட்டது. இது {country} ஒழுங்குமுறை அமைப்பின் அனுமதி, பதிவு அல்லது உரிமம் அல்ல; அங்குள்ள பயனுறுதிறன் அல்லது தற்போதைய கிடைப்புத்திறன் பற்றி எதுவும் கூறவில்லை.',
  kn: 'ಇದನ್ನು ಕೇರಳದ ಔಷಧ ನಿಯಂತ್ರಣ ಪ್ರಾಧಿಕಾರ ನೀಡಿದೆ. ಇದು {country} ನಿಯಂತ್ರಕರ ಅನುಮೋದನೆ, ನೋಂದಣಿ ಅಥವಾ ಪರವಾನಗಿಯಲ್ಲ; ಅಲ್ಲಿನ ಪರಿಣಾಮಕಾರಿತ್ವ ಅಥವಾ ಪ್ರಸ್ತುತ ಲಭ್ಯತೆ ಬಗ್ಗೆ ಏನನ್ನೂ ಹೇಳುವುದಿಲ್ಲ.',
};

const freeSaleDocs: readonly {
  id: string;
  country: CountryCode;
  issuedOn: string;
  products: readonly string[];
  /** The letter's own print for the destination. */
  printed: string;
}[] = [
  {
    id: 'certs-freesale-australia',
    country: 'AU',
    issuedOn: '2024-03-11',
    products: SIX_2024,
    printed: 'AUSTRALIA',
  },
  {
    id: 'certs-freesale-canada',
    country: 'CA',
    issuedOn: '2024-03-11',
    products: SIX_2024,
    printed: 'CANADA',
  },
  {
    id: 'certs-freesale-usa',
    country: 'US',
    issuedOn: '2024-03-11',
    products: SIX_2024,
    printed: 'USA',
  },
  {
    id: 'certs-freesale-saudi-arabia',
    country: 'SA',
    issuedOn: '2024-03-11',
    products: SIX_2024,
    printed: 'SAUDI ARABIA',
  },
  {
    id: 'certs-freesale-qatar',
    country: 'QA',
    issuedOn: '2024-03-11',
    products: SIX_2024,
    printed: 'QATAR',
  },
  {
    id: 'certs-freesale-kuwait',
    country: 'KW',
    issuedOn: '2024-03-11',
    products: SIX_2024,
    printed: 'KUWAIT',
  },
  {
    id: 'certs-freesale-bahrain',
    country: 'BH',
    issuedOn: '2024-03-11',
    products: SIX_2024,
    printed: 'BAHARIN',
  },
  {
    id: 'certs-freesale-oman',
    country: 'OM',
    issuedOn: '2024-03-11',
    products: SIX_2024,
    printed: 'OMAN',
  },
  {
    id: 'certs-freesale-uk',
    country: 'GB',
    issuedOn: '2023-05-22',
    products: FIVE_2023,
    printed: 'UK',
  },
  {
    id: 'certs-freesale-uae',
    country: 'AE',
    issuedOn: '2023-05-22',
    products: FIVE_2023,
    printed: 'UAE',
  },
];

/**
 * Fill {placeholders} in a localised template. A value may be a plain string
 * (identical in every language, e.g. a count) or itself localised (e.g. a
 * country name), in which case each language gets its own word.
 */
export function fillLocalized(
  template: Localized,
  values: Record<string, Localized | string>,
): Localized {
  return Object.fromEntries(
    (Object.keys(template) as Locale[]).map((locale) => [
      locale,
      Object.entries(values).reduce(
        (text, [key, value]) =>
          text.replaceAll(
            `{${key}}`,
            typeof value === 'string' ? value : (value[locale] ?? value.en),
          ),
        template[locale],
      ),
    ]),
  ) as Localized;
}

export const documents: readonly CertificateDoc[] = [
  {
    id: 'certs-gmp-1152',
    group: 'manufacturing',
    name: {
      en: 'Certificate of Good Manufacturing Practice (GMP)',
      ml: 'ഗുഡ് മാനുഫാക്ചറിംഗ് പ്രാക്ടീസ് (ജി.എം.പി.) സർട്ടിഫിക്കറ്റ്',
      hi: 'गुड मैन्युफैक्चरिंग प्रैक्टिस (जीएमपी) प्रमाणपत्र',
      ta: 'நல்லுற்பத்தி நடைமுறை (ஜிஎம்பி) சான்றிதழ்',
      kn: 'ಉತ್ತಮ ಉತ್ಪಾದನಾ ಪದ್ಧತಿ (ಜಿಎಂಪಿ) ಪ್ರಮಾಣಪತ್ರ',
    },
    issuer: 'Drugs Control Administration, Government of Kerala',
    reference:
      'Form 26 E-1 · G.M.P. No. 1152 dated 22.09.2022 · unit licence 24/25D/2022',
    issuedOn: '2022-09-22',
    expiresOn: '2027-09-21',
    scope: {
      en: 'Certifies that the Alappuzha unit complies with Schedule T good manufacturing practice for four dosage forms — Chooranam, Thailam/oil, soap and cream — for five years from 22 September 2022.',
      ml: '2022 സെപ്റ്റംബർ 22 മുതൽ അഞ്ച് വർഷത്തേക്ക്, ചൂർണം, തൈലം, സോപ്പ്, ക്രീം എന്നീ നാല് രൂപങ്ങൾക്ക് ആലപ്പുഴ യൂണിറ്റ് ഷെഡ്യൂൾ ടി ജി.എം.പി. പാലിക്കുന്നു എന്ന് സാക്ഷ്യപ്പെടുത്തുന്നു.',
      hi: 'प्रमाणित करता है कि अलप्पुझा इकाई 22 सितंबर 2022 से पाँच वर्षों तक चूर्ण, तैल, साबुन और क्रीम — इन चार रूपों के लिए अनुसूची टी की जीएमपी का पालन करती है।',
      ta: '2022 செப்டம்பர் 22 முதல் ஐந்தாண்டுகளுக்கு, சூர்ணம், தைலம், சோப்பு, க்ரீம் ஆகிய நான்கு வடிவங்களுக்கு ஆலப்புழா அலகு அட்டவணை டி ஜிஎம்பி-ஐப் பின்பற்றுகிறது எனச் சான்றளிக்கிறது.',
      kn: '2022 ಸೆಪ್ಟೆಂಬರ್ 22 ರಿಂದ ಐದು ವರ್ಷಗಳವರೆಗೆ ಚೂರ್ಣ, ತೈಲ, ಸಾಬೂನು ಮತ್ತು ಕ್ರೀಮ್ — ಈ ನಾಲ್ಕು ರೂಪಗಳಿಗೆ ಆಲಪ್ಪುಳ ಘಟಕವು ಶೆಡ್ಯೂಲ್ ಟಿ ಜಿಎಂಪಿ ಅನುಸರಿಸುತ್ತದೆ ಎಂದು ಪ್ರಮಾಣೀಕರಿಸುತ್ತದೆ.',
    },
    note: {
      en: 'A GMP certificate covers a manufacturing unit and its listed dosage forms. It is not a product approval and says nothing about efficacy.',
      ml: 'ജി.എം.പി. സർട്ടിഫിക്കറ്റ് ഒരു നിർമ്മാണ യൂണിറ്റിനെയും പട്ടികപ്പെടുത്തിയ രൂപങ്ങളെയും കുറിച്ചുള്ളതാണ്. ഇത് ഉൽപ്പന്ന അനുമതിയല്ല; ഫലപ്രാപ്തിയെക്കുറിച്ച് ഒന്നും പറയുന്നുമില്ല.',
      hi: 'जीएमपी प्रमाणपत्र एक निर्माण इकाई और उसके सूचीबद्ध रूपों के बारे में है। यह उत्पाद स्वीकृति नहीं है और प्रभावशीलता के बारे में कुछ नहीं कहता।',
      ta: 'ஜிஎம்பி சான்றிதழ் ஒரு உற்பத்தி அலகு மற்றும் அதன் பட்டியலிடப்பட்ட வடிவங்களைப் பற்றியது. இது தயாரிப்பு அனுமதி அல்ல; பயனுறுதிறன் பற்றி எதுவும் கூறவில்லை.',
      kn: 'ಜಿಎಂಪಿ ಪ್ರಮಾಣಪತ್ರವು ಉತ್ಪಾದನಾ ಘಟಕ ಮತ್ತು ಅದರ ಪಟ್ಟಿ ಮಾಡಿದ ರೂಪಗಳಿಗೆ ಸಂಬಂಧಿಸಿದೆ. ಇದು ಉತ್ಪನ್ನ ಅನುಮೋದನೆಯಲ್ಲ ಮತ್ತು ಪರಿಣಾಮಕಾರಿತ್ವದ ಬಗ್ಗೆ ಏನನ್ನೂ ಹೇಳುವುದಿಲ್ಲ.',
    },
  },
  {
    id: 'certs-form-25d',
    group: 'manufacturing',
    name: {
      en: 'Manufacturing licence — Form 25D',
      ml: 'നിർമ്മാണ ലൈസൻസ് — ഫോം 25D',
      hi: 'निर्माण लाइसेंस — फॉर्म 25D',
      ta: 'உற்பத்தி உரிமம் — படிவம் 25D',
      kn: 'ಉತ್ಪಾದನಾ ಪರವಾನಗಿ — ಫಾರಂ 25D',
    },
    issuer:
      'Deputy Drugs Controller (Ayurveda) & State Licensing Authority, Kerala',
    reference:
      'Licence No. KL/D/142/2026 · previous no. 24/25D/2022 · verification date 25/11/2026',
    issuedOn: '2022-09-22',
    scope: {
      en: 'Licence to manufacture for sale Ayurvedic, Siddha, Sowa-Rigpa and Unani drugs at the Kalath Ward, Alappuzha premises. The competent technical staff and the Schedule T drug list sit in annexures that are not reproduced here.',
      ml: 'കാലത്ത് വാർഡ്, ആലപ്പുഴയിലെ പരിസരത്ത് ആയുർവേദ, സിദ്ധ, സോവ-രിഗ്പ, യുനാനി മരുന്നുകൾ വിൽപ്പനയ്ക്കായി നിർമ്മിക്കാനുള്ള ലൈസൻസ്. യോഗ്യതയുള്ള സാങ്കേതിക ജീവനക്കാരുടെയും ഷെഡ്യൂൾ ടി മരുന്നുകളുടെയും പട്ടികകൾ അനുബന്ധങ്ങളിലാണ്; അവ ഇവിടെ ചേർത്തിട്ടില്ല.',
      hi: 'कालथ वार्ड, अलप्पुझा परिसर में आयुर्वेदिक, सिद्ध, सोवा-रिग्पा और यूनानी औषधियाँ बनाने और बेचने का लाइसेंस। योग्य तकनीकी स्टाफ और अनुसूची टी की सूची अनुलग्नकों में है, जिन्हें यहाँ नहीं दोहराया गया।',
      ta: 'காலத் வார்டு, ஆலப்புழா வளாகத்தில் ஆயுர்வேத, சித்த, சோவா-ரிக்பா, யுனானி மருந்துகளைத் தயாரித்து விற்கும் உரிமம். தகுதியான தொழில்நுட்பப் பணியாளர்கள் மற்றும் அட்டவணை டி மருந்துப் பட்டியல் இணைப்புகளில் உள்ளன; அவை இங்கு தரப்படவில்லை.',
      kn: 'ಕಾಲತ್ ವಾರ್ಡ್, ಆಲಪ್ಪುಳ ಆವರಣದಲ್ಲಿ ಆಯುರ್ವೇದ, ಸಿದ್ಧ, ಸೋವಾ-ರಿಗ್ಪಾ ಮತ್ತು ಯುನಾನಿ ಔಷಧಿಗಳನ್ನು ತಯಾರಿಸಿ ಮಾರಾಟ ಮಾಡುವ ಪರವಾನಗಿ. ಅರ್ಹ ತಾಂತ್ರಿಕ ಸಿಬ್ಬಂದಿ ಮತ್ತು ಶೆಡ್ಯೂಲ್ ಟಿ ಔಷಧ ಪಟ್ಟಿ ಅನುಬಂಧಗಳಲ್ಲಿವೆ; ಅವನ್ನು ಇಲ್ಲಿ ನೀಡಿಲ್ಲ.',
    },
    note: {
      en: 'A manufacturing licence permits production at a named premises; it is not a marketing or quality endorsement of any single product.',
      ml: 'നിർമ്മാണ ലൈസൻസ് ഒരു നിർദ്ദിഷ്ട പരിസരത്ത് ഉൽപ്പാദനം അനുവദിക്കുന്നു; ഏതെങ്കിലും ഒരു ഉൽപ്പന്നത്തിന്റെ വിപണനാനുമതിയോ ഗുണനിലവാര അംഗീകാരമോ അല്ല.',
      hi: 'निर्माण लाइसेंस किसी नामित परिसर में उत्पादन की अनुमति देता है; यह किसी एक उत्पाद की विपणन या गुणवत्ता स्वीकृति नहीं है।',
      ta: 'உற்பத்தி உரிமம் ஒரு குறிப்பிட்ட வளாகத்தில் தயாரிப்பை அனுமதிக்கிறது; இது எந்தவொரு தயாரிப்பின் சந்தைப்படுத்தல் அல்லது தரச் சான்று அல்ல.',
      kn: 'ಉತ್ಪಾದನಾ ಪರವಾನಗಿ ನಿಗದಿತ ಆವರಣದಲ್ಲಿ ಉತ್ಪಾದನೆಗೆ ಅನುಮತಿ ನೀಡುತ್ತದೆ; ಇದು ಯಾವುದೇ ಒಂದು ಉತ್ಪನ್ನದ ಮಾರುಕಟ್ಟೆ ಅಥವಾ ಗುಣಮಟ್ಟದ ಅನುಮೋದನೆಯಲ್ಲ.',
    },
  },
  {
    id: 'certs-municipality-form-2',
    group: 'registration',
    name: {
      en: 'Alappuzha Municipality enterprise licence — Form 2',
      ml: 'ആലപ്പുഴ മുനിസിപ്പാലിറ്റി എന്റർപ്രൈസ് ലൈസൻസ് — ഫോം 2',
      hi: 'अलप्पुझा नगरपालिका उद्यम लाइसेंस — फॉर्म 2',
      ta: 'ஆலப்புழா நகராட்சி நிறுவன உரிமம் — படிவம் 2',
      kn: 'ಆಲಪ್ಪುಳ ನಗರಸಭೆ ಉದ್ಯಮ ಪರವಾನಗಿ — ಫಾರಂ 2',
    },
    issuer: 'Alappuzha Municipality, Government of Kerala',
    reference:
      'Licence No. BFIF02-M040500-01867-2026 · valid 01-04-2026 to 31-03-2027',
    issuedOn: '2026-04-01',
    expiresOn: '2027-03-31',
    scope: {
      en: 'Trade licence for the shop at Building No. 4-625/A, Kalath, Alappuzha, under the business category “trade/commercial — sale of Ayurvedic medicines and oils”.',
      ml: 'ബിൽഡിംഗ് നമ്പർ 4-625/A, കാലത്ത്, ആലപ്പുഴയിലെ കടയ്ക്കുള്ള ട്രേഡ് ലൈസൻസ്; വിഭാഗം "ട്രേഡ്/കൊമേഴ്സ്യൽ — ആയുർവേദ മരുന്നുകളുടെയും എണ്ണകളുടെയും വിൽപ്പന".',
      hi: 'भवन संख्या 4-625/A, कालथ, अलप्पुझा की दुकान के लिए ट्रेड लाइसेंस, श्रेणी "ट्रेड/कमर्शियल — आयुर्वेदिक औषधियों और तेलों की बिक्री"।',
      ta: 'கட்டிடம் எண் 4-625/A, காலத், ஆலப்புழா கடைக்கான வணிக உரிமம்; பிரிவு "வணிகம் — ஆயுர்வேத மருந்துகள் மற்றும் எண்ணெய்களின் விற்பனை".',
      kn: 'ಕಟ್ಟಡ ಸಂಖ್ಯೆ 4-625/A, ಕಾಲತ್, ಆಲಪ್ಪುಳ ಅಂಗಡಿಗೆ ವ್ಯಾಪಾರ ಪರವಾನಗಿ; ವರ್ಗ "ವ್ಯಾಪಾರ — ಆಯುರ್ವೇದ ಔಷಧಿ ಮತ್ತು ಎಣ್ಣೆಗಳ ಮಾರಾಟ".',
    },
    redaction: {
      en: 'Redacted before publication: an identity photograph and two personal phone numbers.',
      ml: 'പ്രസിദ്ധീകരണത്തിന് മുൻപ് മറച്ചത്: ഒരു ഐഡന്റിറ്റി ഫോട്ടോയും രണ്ട് വ്യക്തിഗത ഫോൺ നമ്പറുകളും.',
      hi: 'प्रकाशन से पहले हटाया गया: एक पहचान फोटो और दो व्यक्तिगत फ़ोन नंबर।',
      ta: 'வெளியீட்டுக்கு முன் மறைக்கப்பட்டது: ஒரு அடையாளப் புகைப்படம் மற்றும் இரு தனிப்பட்ட தொலைபேசி எண்கள்.',
      kn: 'ಪ್ರಕಟಣೆಗೆ ಮೊದಲು ಮುಚ್ಚಲಾಗಿದೆ: ಒಂದು ಗುರುತಿನ ಫೋಟೋ ಮತ್ತು ಎರಡು ವೈಯಕ್ತಿಕ ದೂರವಾಣಿ ಸಂಖ್ಯೆಗಳು.',
    },
    note: {
      en: 'A municipal trade licence confirms that a shop may trade. It says nothing about product quality.',
      ml: 'മുനിസിപ്പൽ ട്രേഡ് ലൈസൻസ് ഒരു കടയ്ക്ക് വ്യാപാരം നടത്താം എന്ന് സ്ഥിരീകരിക്കുന്നു. ഉൽപ്പന്ന ഗുണനിലവാരത്തെക്കുറിച്ച് ഒന്നും പറയുന്നില്ല.',
      hi: 'नगरपालिका ट्रेड लाइसेंस पुष्टि करता है कि दुकान व्यापार कर सकती है। यह उत्पाद गुणवत्ता के बारे में कुछ नहीं कहता।',
      ta: 'நகராட்சி வணிக உரிமம் ஒரு கடை வணிகம் செய்யலாம் என்பதை உறுதிப்படுத்துகிறது. தயாரிப்பு தரம் பற்றி எதுவும் கூறவில்லை.',
      kn: 'ನಗರಸಭೆ ವ್ಯಾಪಾರ ಪರವಾನಗಿ ಅಂಗಡಿಯೊಂದು ವ್ಯಾಪಾರ ಮಾಡಬಹುದು ಎಂಬುದನ್ನು ದೃಢೀಕರಿಸುತ್ತದೆ. ಉತ್ಪನ್ನ ಗುಣಮಟ್ಟದ ಬಗ್ಗೆ ಏನನ್ನೂ ಹೇಳುವುದಿಲ್ಲ.',
    },
  },
  {
    id: 'certs-trade-mark-5545594',
    group: 'registration',
    name: {
      en: 'Trade mark registration — No. 5545594',
      ml: 'ട്രേഡ് മാർക്ക് രജിസ്ട്രേഷൻ — നമ്പർ 5545594',
      hi: 'ट्रेड मार्क पंजीकरण — संख्या 5545594',
      ta: 'வணிக முத்திரைப் பதிவு — எண் 5545594',
      kn: 'ಟ್ರೇಡ್ ಮಾರ್ಕ್ ನೋಂದಣಿ — ಸಂಖ್ಯೆ 5545594',
    },
    issuer: 'Trade Marks Registry, Mumbai — Intellectual Property India',
    reference:
      'Class 5 · registered 26 July 2022 · sealed 29 December 2023 · Form RG-2',
    issuedOn: '2022-07-26',
    scope: {
      en: 'Registers the word mark MARIYAS NATURALS HANDMADE in Class 5. Registration runs for ten years from the application date and can be renewed.',
      ml: 'ക്ലാസ് 5-ൽ MARIYAS NATURALS HANDMADE എന്ന വാക്ക് മാർക്ക് രജിസ്റ്റർ ചെയ്യുന്നു. അപേക്ഷാ തീയതി മുതൽ പത്ത് വർഷത്തേക്കാണ് രജിസ്ട്രേഷൻ; പുതുക്കാനാകും.',
      hi: 'क्लास 5 में MARIYAS NATURALS HANDMADE शब्द-चिह्न का पंजीकरण। पंजीकरण आवेदन तिथि से दस वर्ष के लिए है और नवीकरण योग्य है।',
      ta: 'வகுப்பு 5-ல் MARIYAS NATURALS HANDMADE என்ற சொல் முத்திரையைப் பதிவு செய்கிறது. விண்ணப்பத் தேதியிலிருந்து பத்தாண்டுகளுக்குப் பதிவு செல்லும்; புதுப்பிக்கலாம்.',
      kn: 'ವರ್ಗ 5 ರಲ್ಲಿ MARIYAS NATURALS HANDMADE ಪದ-ಚಿಹ್ನೆಯನ್ನು ನೋಂದಣಿ ಮಾಡುತ್ತದೆ. ಅರ್ಜಿ ದಿನಾಂಕದಿಂದ ಹತ್ತು ವರ್ಷಗಳವರೆಗೆ ನೋಂದಣಿ ಇರುತ್ತದೆ; ನವೀಕರಿಸಬಹುದು.',
    },
    note: {
      en: 'A trade mark protects a name in a class of goods. It is not a quality certificate and not an approval of any product.',
      ml: 'ട്രേഡ് മാർക്ക് ഒരു വിഭാഗം ഉൽപ്പന്നങ്ങളിൽ ഒരു പേരിനെ സംരക്ഷിക്കുന്നു. ഇത് ഗുണനിലവാര സർട്ടിഫിക്കറ്റോ ഏതെങ്കിലും ഉൽപ്പന്നത്തിന്റെ അനുമതിയോ അല്ല.',
      hi: 'ट्रेड मार्क वस्तुओं के एक वर्ग में नाम की रक्षा करता है। यह गुणवत्ता प्रमाणपत्र नहीं है और किसी उत्पाद की स्वीकृति नहीं है।',
      ta: 'வணிக முத்திரை ஒரு வகைப் பொருட்களில் ஒரு பெயரைப் பாதுகாக்கிறது. இது தரச் சான்றிதழ் அல்ல; எந்தவொரு தயாரிப்பின் அனுமதியும் அல்ல.',
      kn: 'ಟ್ರೇಡ್ ಮಾರ್ಕ್ ಒಂದು ವರ್ಗದ ಸರಕುಗಳಲ್ಲಿ ಹೆಸರನ್ನು ರಕ್ಷಿಸುತ್ತದೆ. ಇದು ಗುಣಮಟ್ಟದ ಪ್ರಮಾಣಪತ್ರವಲ್ಲ ಮತ್ತು ಯಾವುದೇ ಉತ್ಪನ್ನದ ಅನುಮೋದನೆಯೂ ಅಲ್ಲ.',
    },
  },
  ...freeSaleDocs.map((doc) => {
    const country = countryNames[doc.country];
    return {
      id: doc.id,
      group: 'freesale' as const,
      name: fillLocalized(freeSaleName, { country }),
      issuer:
        'Office of the Deputy Drugs Controller (Ayurveda), Thiruvananthapuram',
      reference: `Dated ${doc.issuedOn.split('-').reverse().join('/')}`,
      issuedOn: doc.issuedOn,
      scope: fillLocalized(freeSaleScope, {
        count: String(doc.products.length),
        country,
      }),
      products: doc.products,
      note: fillLocalized(freeSaleNote, { country }),
      printedDestination: doc.printed,
      country: doc.country,
    };
  }),
];

export const documentById = new Map(
  documents.map((document) => [document.id, document]),
);
