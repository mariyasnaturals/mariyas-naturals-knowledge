/**
 * The consent banner and the two footer labels it needs, in five languages.
 *
 * Kept as data rather than five JSON dictionaries because the wording has to be
 * read next to the analytics code that shows it. The text says exactly what the
 * code does: measurement is off until a choice is made, and the choice can be
 * changed later from the footer.
 *
 * Translation status: machine-assisted, reviewed for terminology only. No human
 * native-speaker approval is claimed anywhere (see
 * docs/evidence/round-16-acceptance-report.md).
 */
import type { Locale } from '../i18n';

export interface ConsentCopy {
  title: string;
  body: string;
  accept: string;
  reject: string;
  policyLink: string;
  /** Footer button that re-opens the banner. */
  settings: string;
  /** Footer link to the privacy notice. */
  privacy: string;
  /** Announced to assistive technology when the banner opens. */
  opened: string;
}

export const consentCopy: Record<Locale, ConsentCopy> = {
  en: {
    title: 'Cookies and privacy',
    body: 'To improve our website, we would like your permission to use Google Analytics to understand visits, the products people look at, and clicks on buying links and WhatsApp links. You can use the website without giving permission, and you can change your choice at any time from the footer.',
    accept: 'Allow measurement',
    reject: 'No, thank you',
    policyLink: 'Read the privacy notice',
    settings: 'Cookie settings',
    privacy: 'Privacy',
    opened: 'Cookie and measurement settings opened.',
  },
  ml: {
    // Owner's preferred wording, used verbatim.
    title: 'കുക്കികളും സ്വകാര്യതയും',
    body: 'ഞങ്ങളുടെ വെബ്‌സൈറ്റ് കൂടുതൽ മെച്ചപ്പെടുത്തുന്നതിനായി സന്ദർശനങ്ങൾ, ഉൽപ്പന്നങ്ങൾ കാണുന്നതും വാങ്ങൽ ലിങ്കുകളിലും WhatsApp ലിങ്കുകളിലും ക്ലിക്ക് ചെയ്യുന്നതും Google Analytics ഉപയോഗിച്ച് വിലയിരുത്താൻ നിങ്ങളുടെ അനുമതി ആവശ്യമാണ്. അനുമതി നൽകാതെയും വെബ്‌സൈറ്റ് ഉപയോഗിക്കാം.',
    accept: 'അനുവദിക്കുക',
    reject: 'വേണ്ട, നന്ദി',
    policyLink: 'സ്വകാര്യതാ നയം വായിക്കുക',
    settings: 'കുക്കി ക്രമീകരണങ്ങൾ',
    privacy: 'സ്വകാര്യത',
    opened: 'കുക്കി, അളവെടുപ്പ് ക്രമീകരണങ്ങൾ തുറന്നു.',
  },
  hi: {
    title: 'कुकीज़ और गोपनीयता',
    body: 'अपनी वेबसाइट बेहतर बनाने के लिए हम Google Analytics की सहायता से यह समझना चाहते हैं कि लोग कितनी बार आते हैं, कौन-से उत्पाद देखते हैं, और खरीद तथा व्हाट्सएप लिंक पर क्लिक करते हैं। अनुमति दिए बिना भी वेबसाइट पूरी तरह उपयोग की जा सकती है, और अपना चयन आप कभी भी फुटर से बदल सकते हैं।',
    accept: 'अनुमति दें',
    reject: 'नहीं, धन्यवाद',
    policyLink: 'गोपनीयता नीति पढ़ें',
    settings: 'कुकी सेटिंग्स',
    privacy: 'गोपनीयता',
    opened: 'कुकी और मापन सेटिंग्स खोली गईं।',
  },
  ta: {
    title: 'குக்கிகள் மற்றும் தனியுரிமை',
    body: 'எங்கள் இணையதளத்தை மேம்படுத்த, வருகைகள், மக்கள் பார்க்கும் பொருட்கள், வாங்கும் இணைப்புகள் மற்றும் வாட்ஸ்அப் இணைப்புகளில் உள்ள கிளிக்குகள் ஆகியவற்றை Google Analytics மூலம் அறிய உங்கள் அனுமதி தேவை. அனுமதி தராமலும் இணையதளத்தை முழுமையாகப் பயன்படுத்தலாம்; உங்கள் தேர்வை எப்போது வேண்டுமானாலும் அடிக்குறிப்பிலிருந்து மாற்றலாம்.',
    accept: 'அனுமதிக்கவும்',
    reject: 'வேண்டாம், நன்றி',
    policyLink: 'தனியுரிமைக் கொள்கையைப் படிக்கவும்',
    settings: 'குக்கி அமைப்புகள்',
    privacy: 'தனியுரிமை',
    opened: 'குக்கி மற்றும் அளவீட்டு அமைப்புகள் திறக்கப்பட்டன.',
  },
  kn: {
    title: 'ಕುಕೀಗಳು ಮತ್ತು ಗೋಪ್ಯತೆ',
    body: 'ನಮ್ಮ ವೆಬ್‌ಸೈಟ್ ಉತ್ತಮಗೊಳಿಸಲು, ಭೇಟಿಗಳು, ಜನರು ನೋಡುವ ಉತ್ಪನ್ನಗಳು, ಖರೀದಿ ಲಿಂಕ್‌ಗಳು ಮತ್ತು ವಾಟ್ಸಪ್ ಲಿಂಕ್‌ಗಳ ಮೇಲಿನ ಕ್ಲಿಕ್ಕುಗಳನ್ನು Google Analytics ಮೂಲಕ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ನಿಮ್ಮ ಅನುಮತಿ ಬೇಕು. ಅನುಮತಿ ನೀಡದೆಯೂ ವೆಬ್‌ಸೈಟ್ ಪೂರ್ಣವಾಗಿ ಬಳಸಬಹುದು; ಆಯ್ಕೆಯನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ ಪಾದದಿಂದ ಬದಲಾಯಿಸಬಹುದು.',
    accept: 'ಅನುಮತಿ ನೀಡಿ',
    reject: 'ಬೇಡ, ಧನ್ಯವಾದ',
    policyLink: 'ಗೋಪ್ಯತಾ ನೀತಿ ಓದಿ',
    settings: 'ಕುಕೀ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    privacy: 'ಗೋಪ್ಯತೆ',
    opened: 'ಕುಕೀ ಮತ್ತು ಮಾಪನ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆಯಲಾಗಿದೆ.',
  },
};
