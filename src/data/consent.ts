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
    title: 'Cookies and measurement',
    body: 'We would like to measure how this site is used — pages opened, products viewed and clicks on links to our store and to WhatsApp — so we can improve it. Nothing is measured until you choose, and you can change your choice from the footer at any time.',
    accept: 'Allow measurement',
    reject: 'No, thank you',
    policyLink: 'Read the privacy notice',
    settings: 'Cookie settings',
    privacy: 'Privacy',
    opened: 'Cookie and measurement settings opened.',
  },
  ml: {
    title: 'കുക്കികളും അളവെടുപ്പും',
    body: 'ഈ സൈറ്റ് എങ്ങനെ ഉപയോഗിക്കുന്നു എന്ന് — തുറന്ന പേജുകൾ, കണ്ട ഉൽപ്പന്നങ്ങൾ, ഞങ്ങളുടെ സ്റ്റോറിലേക്കും വാട്ട്സ്ആപ്പിലേക്കുമുള്ള ക്ലിക്കുകൾ — അളക്കാൻ ഞങ്ങൾ ആഗ്രഹിക്കുന്നു. നിങ്ങൾ തിരഞ്ഞെടുക്കുന്നതുവരെ ഒന്നും അളക്കില്ല; തിരഞ്ഞെടുപ്പ് എപ്പോൾ വേണമെങ്കിലും ഫൂട്ടറിൽ നിന്ന് മാറ്റാം.',
    accept: 'അളവെടുക്കാൻ അനുവദിക്കുക',
    reject: 'വേണ്ട, നന്ദി',
    policyLink: 'സ്വകാര്യതാ അറിയിപ്പ് വായിക്കുക',
    settings: 'കുക്കി ക്രമീകരണങ്ങൾ',
    privacy: 'സ്വകാര്യത',
    opened: 'കുക്കി, അളവെടുപ്പ് ക്രമീകരണങ്ങൾ തുറന്നു.',
  },
  hi: {
    title: 'कुकीज़ और मापन',
    body: 'हम जानना चाहते हैं कि यह साइट कैसे उपयोग होती है — खोले गए पेज, देखे गए उत्पाद और हमारे स्टोर तथा व्हाट्सएप के लिंक पर क्लिक। आप चुनने तक कुछ भी मापा नहीं जाता, और अपना चयन आप कभी भी फुटर से बदल सकते हैं।',
    accept: 'मापन की अनुमति दें',
    reject: 'नहीं, धन्यवाद',
    policyLink: 'गोपनीयता सूचना पढ़ें',
    settings: 'कुकी सेटिंग्स',
    privacy: 'गोपनीयता',
    opened: 'कुकी और मापन सेटिंग्स खोली गईं।',
  },
  ta: {
    title: 'குக்கிகள் மற்றும் அளவீடு',
    body: 'இந்தத் தளம் எப்படிப் பயன்படுத்தப்படுகிறது — திறக்கப்பட்ட பக்கங்கள், பார்த்த பொருட்கள், எங்கள் கடைக்கும் வாட்ஸ்அப்பிற்கும் உள்ள இணைப்புகளில் உள்ள கிளிக்குகள் — என்பதை அளவிட விரும்புகிறோம். நீங்கள் தேர்ந்தெடுக்கும் வரை எதுவும் அளவிடப்படாது; உங்கள் தேர்வை எப்போதும் அடிக்குறிப்பிலிருந்து மாற்றலாம்.',
    accept: 'அளவீட்டை அனுமதிக்கவும்',
    reject: 'வேண்டாம், நன்றி',
    policyLink: 'தனியுரிமை அறிவிப்பைப் படிக்கவும்',
    settings: 'குக்கி அமைப்புகள்',
    privacy: 'தனியுரிமை',
    opened: 'குக்கி மற்றும் அளவீட்டு அமைப்புகள் திறக்கப்பட்டன.',
  },
  kn: {
    title: 'ಕುಕೀಗಳು ಮತ್ತು ಮಾಪನ',
    body: 'ಈ ಸೈಟ್ ಹೇಗೆ ಬಳಸಲ್ಪಡುತ್ತದೆ ಎಂಬುದನ್ನು — ತೆರೆದ ಪುಟಗಳು, ನೋಡಿದ ಉತ್ಪನ್ನಗಳು, ನಮ್ಮ ಅಂಗಡಿ ಹಾಗೂ ವಾಟ್ಸಪ್ ಲಿಂಕ್‌ಗಳ ಮೇಲಿನ ಕ್ಲಿಕ್ಕುಗಳು — ಅಳೆಯಲು ನಾವು ಬಯಸುತ್ತೇವೆ. ನೀವು ಆಯ್ಕೆ ಮಾಡುವವರೆಗೆ ಏನನ್ನೂ ಅಳೆಯಲಾಗುವುದಿಲ್ಲ; ಆಯ್ಕೆಯನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ ಪಾದದಿಂದ ಬದಲಾಯಿಸಬಹುದು.',
    accept: 'ಮಾಪನಕ್ಕೆ ಅನುಮತಿ ನೀಡಿ',
    reject: 'ಬೇಡ, ಧನ್ಯವಾದ',
    policyLink: 'ಗೋಪ್ಯತಾ ಸೂಚನೆ ಓದಿ',
    settings: 'ಕುಕೀ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    privacy: 'ಗೋಪ್ಯತೆ',
    opened: 'ಕುಕೀ ಮತ್ತು ಮಾಪನ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆಯಲಾಗಿದೆ.',
  },
};
