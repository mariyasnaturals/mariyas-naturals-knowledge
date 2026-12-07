/**
 * The privacy notice, in five languages.
 *
 * Every sentence describes behaviour that exists in this repository: what the
 * analytics component sends, which cookies Google's tag sets once consent is
 * given, what the `.com` store does with `mn_source`, and what the care
 * assistant never records. It was written against the code, not against a
 * template, because a notice that overstates or understates the code is worse
 * than none.
 *
 * It is not legal advice and it is not a native-speaker-approved translation.
 * The owner should read it before the release goes live; see
 * docs/evidence/round-16-acceptance-report.md.
 */
import type { Locale } from '../i18n';

export interface PrivacySection {
  heading: string;
  paragraphs: string[];
}

export interface PrivacyCopy {
  title: string;
  description: string;
  heading: string;
  updated: string;
  intro: string;
  sections: PrivacySection[];
  contactHeading: string;
  contactBody: string;
}

export const privacyCopy: Record<Locale, PrivacyCopy> = {
  en: {
    title: 'Privacy notice',
    description:
      'What this website measures, which cookies analytics sets, and how to change or withdraw your choice.',
    heading: 'Privacy notice',
    updated: 'Last updated 7 December 2026',
    intro:
      'This is the discovery site for Mariyas Naturals. Every page can be read without an account, without a form, and without giving us your name, email address or phone number. Measurement is optional and stays off until you allow it.',
    sections: [
      {
        heading: 'What we measure',
        paragraphs: [
          'If you allow measurement, we record: the page you opened, the product page you viewed, clicks on links that take you to our official store or to WhatsApp, and the language you chose. Each record also notes the page path and the page language.',
          'The care assistant runs in your browser. Your questions and its answers are not measured, not logged and not sent anywhere.',
        ],
      },
      {
        heading: 'Analytics and cookies',
        paragraphs: [
          'Measurement uses Google Analytics 4, property 564470913, Measurement ID G-1X77JJDQ9E. When you allow it, your browser loads Google’s tag and Google sets its analytics cookies — _ga and _ga_<container> — which let Analytics tell one visit from another. They expire after up to two years.',
          'This site does not use advertising cookies, remarketing, Google Signals, enhanced conversions or user-provided data collection.',
        ],
      },
      {
        heading: 'One journey across two websites',
        paragraphs: [
          'Purchases are completed on www.mariyasnaturals.com, so the journey can cross two hosts. With your permission, Google Analytics links those two visits so one journey is not counted as two. Google does this with its own _gl parameter and with cookies on both sites.',
          'Our purchase links also carry mn_source=static_in, which tells the store that the visit started here. It names the site, not you.',
        ],
      },
      {
        heading: 'Clicks to the store and to WhatsApp',
        paragraphs: [
          'A click on a purchase link is recorded as a click to the store. It is not an order, and it does not tell us what you bought — the purchase happens on the store, under the store’s own privacy notice.',
          'A click on a WhatsApp link is recorded as a click. The message you then write is private: its content is never measured, and a click does not tell us that you sent one.',
        ],
      },
      {
        heading: 'What is never sent',
        paragraphs: [
          'No names, email addresses, phone numbers, postal addresses, payment or checkout details, WhatsApp message content or care-assistant questions. Recorded addresses keep only the page path and the attribution parameters that matter; anything else in the address bar is dropped before an event is sent.',
        ],
      },
      {
        heading: 'Your choice',
        paragraphs: [
          'Measurement runs only after you allow it. If you choose “No, thank you”, no analytics tag is loaded and no analytics cookie is set.',
          'To change or withdraw a choice, open “Cookie settings” in the footer. Withdrawing deletes the analytics cookies and stops further events on that page.',
        ],
      },
      {
        heading: 'Retention and your rights',
        paragraphs: [
          'Google Analytics keeps event data for the period configured in the property. To ask what is held about your visit, or to ask us to delete it, write to enquiry@mariyasnaturals.com.',
        ],
      },
    ],
    contactHeading: 'Contact',
    contactBody:
      'Mariyas Naturals, 4/625 Kalath Ward, Thalavady South S.O, Avalookkunnu P.O, Alappuzha – 688006, Kerala. Email enquiry@mariyasnaturals.com, or message +91 90488 88 394 on WhatsApp.',
  },

  ml: {
    title: 'സ്വകാര്യതാ അറിയിപ്പ്',
    description:
      'ഈ വെബ്‌സൈറ്റ് എന്താണ് അളക്കുന്നത്, അനലിറ്റിക്സ് ഏത് കുക്കികൾ സജ്ജമാക്കുന്നു, നിങ്ങളുടെ തിരഞ്ഞെടുപ്പ് എങ്ങനെ മാറ്റാം.',
    heading: 'സ്വകാര്യതാ അറിയിപ്പ്',
    updated: 'അവസാനം പുതുക്കിയത്: 2026 ഡിസംബർ 7',
    intro:
      'ഇത് മരിയാസ് നാച്ചുറൽസിന്റെ പരിചയ വെബ്‌സൈറ്റ് ആണ്. അക്കൗണ്ടോ ഫോമോ ഇല്ലാതെ, നിങ്ങളുടെ പേരോ ഇമെയിലോ ഫോൺ നമ്പറോ നൽകാതെ എല്ലാ പേജുകളും വായിക്കാം. അളവെടുപ്പ് ഓപ്ഷണൽ ആണ്; നിങ്ങൾ അനുവദിക്കുന്നതുവരെ അത് പ്രവർത്തിക്കില്ല.',
    sections: [
      {
        heading: 'ഞങ്ങൾ അളക്കുന്നത്',
        paragraphs: [
          'നിങ്ങൾ അനുവദിച്ചാൽ ഞങ്ങൾ രേഖപ്പെടുത്തുന്നത്: തുറന്ന പേജ്, കണ്ട ഉൽപ്പന്ന പേജ്, ഔദ്യോഗിക സ്റ്റോറിലേക്കും വാട്ട്സ്ആപ്പിലേക്കുമുള്ള ലിങ്കുകളിലെ ക്ലിക്കുകൾ, നിങ്ങൾ തിരഞ്ഞെടുത്ത ഭാഷ. ഓരോ രേഖയിലും പേജ് പാത്തും പേജ് ഭാഷയും ഉണ്ടാകും.',
          'കെയർ അസിസ്റ്റന്റ് നിങ്ങളുടെ ബ്രൗസറിൽ പ്രവർത്തിക്കുന്നു. നിങ്ങളുടെ ചോദ്യങ്ങളും അതിന്റെ മറുപടികളും അളക്കുന്നില്ല, രേഖപ്പെടുത്തുന്നില്ല, എങ്ങോട്ടും അയക്കുന്നില്ല.',
        ],
      },
      {
        heading: 'അനലിറ്റിക്സും കുക്കികളും',
        paragraphs: [
          'അളവെടുപ്പിന് ഗൂഗിൾ അനലിറ്റിക്സ് 4 ഉപയോഗിക്കുന്നു — പ്രോപ്പർട്ടി 564470913, മെഷർമെന്റ് ഐഡി G-1X77JJDQ9E. നിങ്ങൾ അനുവദിക്കുമ്പോൾ ബ്രൗസർ ഗൂഗിളിന്റെ ടാഗ് ലോഡ് ചെയ്യുന്നു, ഗൂഗിൾ അതിന്റെ അനലിറ്റിക്സ് കുക്കികൾ — _ga, _ga_<container> — സജ്ജമാക്കുന്നു. രണ്ടു വർഷം വരെ ഇവ നിലനിൽക്കാം.',
          'ഈ സൈറ്റ് പരസ്യ കുക്കികൾ, റിമാർക്കറ്റിംഗ്, ഗൂഗിൾ സിഗ്നൽസ്, എൻഹാൻസ്ഡ് കൺവേർഷനുകൾ എന്നിവ ഉപയോഗിക്കുന്നില്ല.',
        ],
      },
      {
        heading: 'രണ്ട് വെബ്‌സൈറ്റുകളിലായി ഒരു യാത്ര',
        paragraphs: [
          'വാങ്ങൽ www.mariyasnaturals.com-ൽ പൂർത്തിയാകുന്നു. അതിനാൽ യാത്ര രണ്ട് ഹോസ്റ്റുകളിലൂടെ പോകാം. നിങ്ങളുടെ അനുമതിയോടെ ഗൂഗിൾ അനലിറ്റിക്സ് ആ രണ്ട് സന്ദർശനങ്ങളും ബന്ധിപ്പിക്കുന്നു, ഒരു യാത്ര രണ്ടായി കണക്കാക്കാതിരിക്കാൻ. ഇതിന് ഗൂഗിളിന്റെ _gl പരാമീറ്ററും ഇരു സൈറ്റുകളിലെയും കുക്കികളും ഉപയോഗിക്കുന്നു.',
          'ഞങ്ങളുടെ വാങ്ങൽ ലിങ്കുകളിൽ mn_source=static_in ഉണ്ട് — സന്ദർശനം ഇവിടെ തുടങ്ങി എന്ന് സ്റ്റോറിനോട് പറയാൻ. അത് സൈറ്റിനെ സൂചിപ്പിക്കുന്നു, നിങ്ങളെയല്ല.',
        ],
      },
      {
        heading: 'സ്റ്റോറിലേക്കും വാട്ട്സ്ആപ്പിലേക്കുമുള്ള ക്ലിക്കുകൾ',
        paragraphs: [
          'വാങ്ങൽ ലിങ്കിലെ ക്ലിക്ക് സ്റ്റോറിലേക്കുള്ള ക്ലിക്കായി രേഖപ്പെടുത്തുന്നു. അത് ഒരു ഓർഡർ അല്ല; നിങ്ങൾ എന്താണ് വാങ്ങിയതെന്ന് ഞങ്ങൾ അറിയുന്നുമില്ല — വാങ്ങൽ സ്റ്റോറിൽ, സ്റ്റോറിന്റെ സ്വകാര്യതാ അറിയിപ്പ് പ്രകാരം നടക്കുന്നു.',
          'വാട്ട്സ്ആപ്പ് ലിങ്കിലെ ക്ലിക്ക് ക്ലിക്കായി രേഖപ്പെടുത്തുന്നു. പിന്നീട് നിങ്ങൾ എഴുതുന്ന സന്ദേശം സ്വകാര്യമാണ്; അതിന്റെ ഉള്ളടക്കം ഒരിക്കലും അളക്കുന്നില്ല.',
        ],
      },
      {
        heading: 'ഒരിക്കലും അയക്കാത്തത്',
        paragraphs: [
          'പേരുകൾ, ഇമെയിൽ വിലാസങ്ങൾ, ഫോൺ നമ്പറുകൾ, തപാൽ വിലാസങ്ങൾ, പേയ്‌മെന്റ് അല്ലെങ്കിൽ ചെക്ക്ഔട്ട് വിവരങ്ങൾ, വാട്ട്സ്ആപ്പ് സന്ദേശ ഉള്ളടക്കം, കെയർ അസിസ്റ്റന്റ് ചോദ്യങ്ങൾ — ഇവയൊന്നും അയക്കുന്നില്ല. രേഖപ്പെടുത്തുന്ന വിലാസത്തിൽ പേജ് പാത്തും ആട്രിബ്യൂഷൻ പരാമീറ്ററുകളും മാത്രം; ബാക്കിയെല്ലാം ഒഴിവാക്കുന്നു.',
        ],
      },
      {
        heading: 'നിങ്ങളുടെ തിരഞ്ഞെടുപ്പ്',
        paragraphs: [
          'നിങ്ങൾ അനുവദിച്ചാൽ മാത്രമേ അളവെടുപ്പ് പ്രവർത്തിക്കൂ. “വേണ്ട, നന്ദി” തിരഞ്ഞെടുത്താൽ അനലിറ്റിക്സ് ടാഗ് ലോഡ് ചെയ്യുന്നില്ല, കുക്കിയും സജ്ജമാക്കുന്നില്ല.',
          'തിരഞ്ഞെടുപ്പ് മാറ്റാൻ ഫൂട്ടറിലെ “കുക്കി ക്രമീകരണങ്ങൾ” തുറക്കുക. പിൻവലിച്ചാൽ അനലിറ്റിക്സ് കുക്കികൾ നീക്കം ചെയ്യുകയും ആ പേജിൽ തുടർന്നുള്ള ഇവന്റുകൾ നിർത്തുകയും ചെയ്യും.',
        ],
      },
      {
        heading: 'സൂക്ഷിപ്പും നിങ്ങളുടെ അവകാശങ്ങളും',
        paragraphs: [
          'ഗൂഗിൾ അനലിറ്റിക്സ് പ്രോപ്പർട്ടിയിൽ ക്രമീകരിച്ച കാലയളവ് വരെ ഇവന്റ് ഡാറ്റ സൂക്ഷിക്കുന്നു. നിങ്ങളുടെ സന്ദർശനത്തെക്കുറിച്ച് എന്താണ് സൂക്ഷിക്കുന്നതെന്ന് അറിയാനോ അത് മായ്ക്കാൻ ആവശ്യപ്പെടാനോ enquiry@mariyasnaturals.com എന്ന വിലാസത്തിൽ എഴുതുക.',
        ],
      },
    ],
    contactHeading: 'ബന്ധപ്പെടുക',
    contactBody:
      'മരിയാസ് നാച്ചുറൽസ്, 4/625 കളത്ത് വാർഡ്, തലവടി സൗത്ത് എസ്.ഒ, അവലൂക്കുന്ന് പി.ഒ, ആലപ്പുഴ – 688006, കേരളം. ഇമെയിൽ enquiry@mariyasnaturals.com, അല്ലെങ്കിൽ വാട്ട്സ്ആപ്പിൽ +91 90488 88 394.',
  },

  hi: {
    title: 'गोपनीयता सूचना',
    description:
      'यह वेबसाइट क्या मापती है, एनालिटिक्स कौन-सी कुकीज़ सेट करता है, और अपना चयन कैसे बदलें।',
    heading: 'गोपनीयता सूचना',
    updated: 'अंतिम अद्यतन: 7 दिसंबर 2026',
    intro:
      'यह मरियास नैचुरल्स की परिचय वेबसाइट है। हर पेज बिना खाते, बिना फ़ॉर्म और बिना अपना नाम, ईमेल या फ़ोन नंबर दिए पढ़ा जा सकता है। मापन वैकल्पिक है और आपकी अनुमति तक बंद रहता है।',
    sections: [
      {
        heading: 'हम क्या मापते हैं',
        paragraphs: [
          'अनुमति देने पर हम दर्ज करते हैं: खोला गया पेज, देखा गया उत्पाद पेज, हमारे आधिकारिक स्टोर और व्हाट्सएप के लिंक पर क्लिक, और आपकी चुनी भाषा। हर रिकॉर्ड में पेज पथ और पेज भाषा भी होती है।',
          'केयर असिस्टेंट आपके ब्राउज़र में चलता है। आपके प्रश्न और उसके उत्तर न मापे जाते हैं, न दर्ज होते हैं, न कहीं भेजे जाते हैं।',
        ],
      },
      {
        heading: 'एनालिटिक्स और कुकीज़',
        paragraphs: [
          'मापन के लिए Google Analytics 4, प्रॉपर्टी 564470913, मेज़रमेंट आईडी G-1X77JJDQ9E का उपयोग होता है। अनुमति देने पर ब्राउज़र Google का टैग लोड करता है और Google अपनी एनालिटिक्स कुकीज़ — _ga और _ga_<container> — सेट करता है, जो दो वर्ष तक रह सकती हैं।',
          'यह साइट विज्ञापन कुकीज़, रीमार्केटिंग, Google Signals, एन्हांस्ड कन्वर्ज़न या उपयोगकर्ता-प्रदत्त डेटा संग्रह का उपयोग नहीं करती।',
        ],
      },
      {
        heading: 'दो वेबसाइटों में एक यात्रा',
        paragraphs: [
          'खरीदारी www.mariyasnaturals.com पर पूरी होती है, इसलिए यात्रा दो होस्ट से गुज़र सकती है। आपकी अनुमति से Google Analytics दोनों विज़िट जोड़ता है ताकि एक यात्रा दो न गिनी जाए। इसके लिए Google का _gl पैरामीटर और दोनों साइटों की कुकीज़ उपयोग होती हैं।',
          'हमारे खरीद लिंक में mn_source=static_in भी होता है, जो स्टोर को बताता है कि यात्रा यहाँ शुरू हुई। यह साइट बताता है, आपको नहीं।',
        ],
      },
      {
        heading: 'स्टोर और व्हाट्सएप पर क्लिक',
        paragraphs: [
          'खरीद लिंक पर क्लिक स्टोर पर क्लिक के रूप में दर्ज होता है। यह ऑर्डर नहीं है और यह नहीं बताता कि आपने क्या खरीदा — खरीदारी स्टोर पर, स्टोर की गोपनीयता सूचना के अंतर्गत होती है।',
          'व्हाट्सएप लिंक पर क्लिक क्लिक के रूप में दर्ज होता है। उसके बाद आप जो संदेश लिखते हैं वह निजी है; उसकी सामग्री कभी नहीं मापी जाती।',
        ],
      },
      {
        heading: 'जो कभी नहीं भेजा जाता',
        paragraphs: [
          'नाम, ईमेल पते, फ़ोन नंबर, डाक पते, भुगतान या चेकआउट विवरण, व्हाट्सएप संदेश सामग्री या केयर असिस्टेंट के प्रश्न। दर्ज पते में केवल पेज पथ और आवश्यक एट्रिब्यूशन पैरामीटर रहते हैं; बाकी सब हटा दिया जाता है।',
        ],
      },
      {
        heading: 'आपका चयन',
        paragraphs: [
          'मापन केवल आपकी अनुमति के बाद चलता है। “नहीं, धन्यवाद” चुनने पर कोई एनालिटिक्स टैग लोड नहीं होता और कोई कुकी सेट नहीं होती।',
          'चयन बदलने के लिए फुटर में “कुकी सेटिंग्स” खोलें। वापस लेने पर एनालिटिक्स कुकीज़ हट जाती हैं और उस पेज पर आगे कोई इवेंट नहीं भेजा जाता।',
        ],
      },
      {
        heading: 'संग्रहण और आपके अधिकार',
        paragraphs: [
          'Google Analytics इवेंट डेटा को प्रॉपर्टी में तय अवधि तक रखता है। अपनी विज़िट के बारे में जानने या उसे हटाने के लिए enquiry@mariyasnaturals.com पर लिखें।',
        ],
      },
    ],
    contactHeading: 'संपर्क',
    contactBody:
      'मरियास नैचुरल्स, 4/625 कलाथ वार्ड, थलवाडी साउथ एस.ओ, अवलूकुन्नु पी.ओ, अलप्पुझा – 688006, केरल। ईमेल enquiry@mariyasnaturals.com, या व्हाट्सएप +91 90488 88 394।',
  },

  ta: {
    title: 'தனியுரிமை அறிவிப்பு',
    description:
      'இந்த இணையதளம் எதை அளவிடுகிறது, பகுப்பாய்வு எந்தக் குக்கிகளை அமைக்கிறது, உங்கள் தேர்வை எப்படி மாற்றுவது.',
    heading: 'தனியுரிமை அறிவிப்பு',
    updated: 'கடைசியாக புதுப்பிக்கப்பட்டது: 7 டிசம்பர் 2026',
    intro:
      'இது மரியாஸ் நேச்சுரல்ஸின் அறிமுக இணையதளம். கணக்கு, படிவம் அல்லது உங்கள் பெயர், மின்னஞ்சல், தொலைபேசி எண் தேவையில்லாமல் எல்லாப் பக்கங்களையும் படிக்கலாம். அளவீடு விருப்பத்தேர்வு; நீங்கள் அனுமதிக்கும் வரை அது இயங்காது.',
    sections: [
      {
        heading: 'நாங்கள் அளவிடுவது',
        paragraphs: [
          'நீங்கள் அனுமதித்தால் நாங்கள் பதிவு செய்வது: திறந்த பக்கம், பார்த்த பொருள் பக்கம், எங்கள் அதிகாரப்பூர்வக் கடைக்கும் வாட்ஸ்அப்பிற்கும் உள்ள இணைப்புகளில் உள்ள கிளிக்குகள், நீங்கள் தேர்ந்தெடுத்த மொழி. ஒவ்வொரு பதிவிலும் பக்கப் பாதையும் பக்க மொழியும் இருக்கும்.',
          'கேர் அசிஸ்டண்ட் உங்கள் உலாவியில் இயங்குகிறது. உங்கள் கேள்விகளும் அதன் பதில்களும் அளவிடப்படுவதில்லை, பதிவு செய்யப்படுவதில்லை, எங்கும் அனுப்பப்படுவதில்லை.',
        ],
      },
      {
        heading: 'பகுப்பாய்வும் குக்கிகளும்',
        paragraphs: [
          'அளவீட்டிற்கு Google Analytics 4 — சொத்து 564470913, அளவீட்டு ஐடி G-1X77JJDQ9E — பயன்படுகிறது. நீங்கள் அனுமதிக்கும்போது உலாவி Google குறிச்சொல்லை ஏற்றுகிறது; Google தன் பகுப்பாய்வு குக்கிகளை — _ga, _ga_<container> — அமைக்கிறது. இவை இரண்டு ஆண்டுகள் வரை நீடிக்கலாம்.',
          'இந்தத் தளம் விளம்பரக் குக்கிகள், மறுஇலக்கு, Google Signals, மேம்பட்ட மாற்றங்கள் அல்லது பயனர் வழங்கிய தரவு சேகரிப்பைப் பயன்படுத்தாது.',
        ],
      },
      {
        heading: 'இரு இணையதளங்களில் ஒரு பயணம்',
        paragraphs: [
          'வாங்குதல் www.mariyasnaturals.com இல் நிறைவடைகிறது, எனவே பயணம் இரு ஹோஸ்ட்களைக் கடக்கலாம். உங்கள் அனுமதியுடன் Google Analytics அந்த இரு வருகைகளை இணைக்கிறது; ஒரு பயணம் இரண்டாகக் கணக்கிடப்படாது. இதற்கு Google இன் _gl அளவுருவும் இரு தளங்களின் குக்கிகளும் பயன்படுகின்றன.',
          'எங்கள் வாங்குதல் இணைப்புகளில் mn_source=static_in உள்ளது — வருகை இங்கே தொடங்கியது என்பதைக் கடைக்குத் தெரிவிக்க. அது தளத்தைக் குறிக்கிறது, உங்களை அல்ல.',
        ],
      },
      {
        heading: 'கடைக்கும் வாட்ஸ்அப்பிற்கும் உள்ள கிளிக்குகள்',
        paragraphs: [
          'வாங்குதல் இணைப்பில் உள்ள கிளிக் கடைக்கான கிளிக்காகப் பதிவாகிறது. அது ஆர்டர் அல்ல; நீங்கள் என்ன வாங்கினீர்கள் என்பதை நாங்கள் அறியோம் — வாங்குதல் கடையில், கடையின் தனியுரிமை அறிவிப்பின் கீழ் நடக்கிறது.',
          'வாட்ஸ்அப் இணைப்பில் உள்ள கிளிக் கிளிக்காகப் பதிவாகிறது. பின்னர் நீங்கள் எழுதும் செய்தி தனிப்பட்டது; அதன் உள்ளடக்கம் ஒருபோதும் அளவிடப்படாது.',
        ],
      },
      {
        heading: 'ஒருபோதும் அனுப்பப்படாதவை',
        paragraphs: [
          'பெயர்கள், மின்னஞ்சல் முகவரிகள், தொலைபேசி எண்கள், தபால் முகவரிகள், கட்டணம் அல்லது செக் அவுட் விவரங்கள், வாட்ஸ்அப் செய்தி உள்ளடக்கம், கேர் அசிஸ்டண்ட் கேள்விகள். பதிவாகும் முகவரியில் பக்கப் பாதையும் தேவையான பண்புக்கூறுகளும் மட்டுமே; மற்றவை நீக்கப்படுகின்றன.',
        ],
      },
      {
        heading: 'உங்கள் தேர்வு',
        paragraphs: [
          'நீங்கள் அனுமதித்த பிறகே அளவீடு இயங்கும். “வேண்டாம், நன்றி” தேர்ந்தெடுத்தால் பகுப்பாய்வுக் குறிச்சொல் ஏற்றப்படாது, குக்கியும் அமைக்கப்படாது.',
          'தேர்வை மாற்ற அடிக்குறிப்பில் “குக்கி அமைப்புகள்” திறக்கவும். திரும்பப் பெற்றால் பகுப்பாய்வுக் குக்கிகள் நீக்கப்படும், அந்தப் பக்கத்தில் மேலும் நிகழ்வுகள் அனுப்பப்படாது.',
        ],
      },
      {
        heading: 'தக்கவைப்பும் உங்கள் உரிமைகளும்',
        paragraphs: [
          'Google Analytics நிகழ்வுத் தரவைச் சொத்தில் அமைக்கப்பட்ட காலம் வரை வைத்திருக்கும். உங்கள் வருகை பற்றி அறிய அல்லது அதை நீக்கக் கேட்க enquiry@mariyasnaturals.com க்கு எழுதுங்கள்.',
        ],
      },
    ],
    contactHeading: 'தொடர்பு',
    contactBody:
      'மரியாஸ் நேச்சுரல்ஸ், 4/625 களத்து வார்டு, தலவடி சவுத் எஸ்.ஓ, அவலூக்குன்னு பி.ஓ, ஆலப்புழா – 688006, கேரளா. மின்னஞ்சல் enquiry@mariyasnaturals.com, அல்லது வாட்ஸ்அப் +91 90488 88 394.',
  },

  kn: {
    title: 'ಗೋಪ್ಯತಾ ಸೂಚನೆ',
    description:
      'ಈ ವೆಬ್‌ಸೈಟ್ ಏನನ್ನು ಅಳೆಯುತ್ತದೆ, ಅನಾಲಿಟಿಕ್ಸ್ ಯಾವ ಕುಕೀಗಳನ್ನು ಸೆಟ್ ಮಾಡುತ್ತದೆ, ನಿಮ್ಮ ಆಯ್ಕೆಯನ್ನು ಹೇಗೆ ಬದಲಾಯಿಸುವುದು.',
    heading: 'ಗೋಪ್ಯತಾ ಸೂಚನೆ',
    updated: 'ಕೊನೆಯ ನವೀಕರಣ: 7 ಡಿಸೆಂಬರ್ 2026',
    intro:
      'ಇದು ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್‌ನ ಪರಿಚಯ ವೆಬ್‌ಸೈಟ್. ಖಾತೆ, ಫಾರ್ಮ್ ಅಥವಾ ನಿಮ್ಮ ಹೆಸರು, ಇಮೇಲ್, ದೂರವಾಣಿ ಸಂಖ್ಯೆ ಇಲ್ಲದೆ ಎಲ್ಲಾ ಪುಟಗಳನ್ನು ಓದಬಹುದು. ಮಾಪನ ಐಚ್ಛಿಕ; ನೀವು ಅನುಮತಿ ನೀಡುವವರೆಗೆ ಅದು ನಡೆಯುವುದಿಲ್ಲ.',
    sections: [
      {
        heading: 'ನಾವು ಅಳೆಯುವುದು',
        paragraphs: [
          'ನೀವು ಅನುಮತಿ ನೀಡಿದರೆ ನಾವು ದಾಖಲಿಸುವುದು: ತೆರೆದ ಪುಟ, ನೋಡಿದ ಉತ್ಪನ್ನ ಪುಟ, ನಮ್ಮ ಅಧಿಕೃತ ಅಂಗಡಿ ಮತ್ತು ವಾಟ್ಸಪ್ ಲಿಂಕ್‌ಗಳ ಮೇಲಿನ ಕ್ಲಿಕ್ಕುಗಳು, ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆ. ಪ್ರತಿ ದಾಖಲೆಯಲ್ಲಿ ಪುಟದ ಪಥ ಮತ್ತು ಪುಟದ ಭಾಷೆ ಇರುತ್ತದೆ.',
          'ಕೇರ್ ಅಸಿಸ್ಟೆಂಟ್ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಚಲಿಸುತ್ತದೆ. ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಅದರ ಉತ್ತರಗಳು ಅಳೆಯಲ್ಪಡುವುದಿಲ್ಲ, ದಾಖಲಾಗುವುದಿಲ್ಲ, ಎಲ್ಲಿಗೂ ಕಳುಹಿಸಲ್ಪಡುವುದಿಲ್ಲ.',
        ],
      },
      {
        heading: 'ಅನಾಲಿಟಿಕ್ಸ್ ಮತ್ತು ಕುಕೀಗಳು',
        paragraphs: [
          'ಮಾಪನಕ್ಕೆ Google Analytics 4 — ಆಸ್ತಿ 564470913, ಮಾಪನ ಐಡಿ G-1X77JJDQ9E — ಬಳಕೆಯಾಗುತ್ತದೆ. ನೀವು ಅನುಮತಿ ನೀಡಿದಾಗ ಬ್ರೌಸರ್ Google ಟ್ಯಾಗ್ ಅನ್ನು ಲೋಡ್ ಮಾಡುತ್ತದೆ ಮತ್ತು Google ತನ್ನ ಅನಾಲಿಟಿಕ್ಸ್ ಕುಕೀಗಳನ್ನು — _ga, _ga_<container> — ಸೆಟ್ ಮಾಡುತ್ತದೆ; ಅವು ಎರಡು ವರ್ಷಗಳವರೆಗೆ ಇರಬಹುದು.',
          'ಈ ಸೈಟ್ ಜಾಹೀರಾತು ಕುಕೀಗಳು, ರೀಮಾರ್ಕೆಟಿಂಗ್, Google Signals, ಎನ್‌ಹ್ಯಾನ್ಸ್ಡ್ ಕನ್ವರ್ಷನ್‌ಗಳು ಅಥವಾ ಬಳಕೆದಾರ-ಒದಗಿಸಿದ ಡೇಟಾ ಸಂಗ್ರಹವನ್ನು ಬಳಸುವುದಿಲ್ಲ.',
        ],
      },
      {
        heading: 'ಎರಡು ವೆಬ್‌ಸೈಟ್‌ಗಳಲ್ಲಿ ಒಂದು ಪ್ರಯಾಣ',
        paragraphs: [
          'ಖರೀದಿ www.mariyasnaturals.com ನಲ್ಲಿ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ, ಆದ್ದರಿಂದ ಪ್ರಯಾಣ ಎರಡು ಹೋಸ್ಟ್‌ಗಳ ಮೂಲಕ ಹೋಗಬಹುದು. ನಿಮ್ಮ ಅನುಮತಿಯೊಂದಿಗೆ Google Analytics ಆ ಎರಡು ಭೇಟಿಗಳನ್ನು ಸೇರಿಸುತ್ತದೆ; ಒಂದು ಪ್ರಯಾಣ ಎರಡಾಗಿ ಎಣಿಸಲ್ಪಡದಂತೆ. ಇದಕ್ಕೆ Google ನ _gl ನಿಯತಾಂಕ ಮತ್ತು ಎರಡೂ ಸೈಟ್‌ಗಳ ಕುಕೀಗಳು ಬಳಕೆಯಾಗುತ್ತವೆ.',
          'ನಮ್ಮ ಖರೀದಿ ಲಿಂಕ್‌ಗಳಲ್ಲಿ mn_source=static_in ಇದೆ — ಭೇಟಿ ಇಲ್ಲಿ ಪ್ರಾರಂಭವಾಯಿತು ಎಂದು ಅಂಗಡಿಗೆ ತಿಳಿಸಲು. ಅದು ಸೈಟ್ ಅನ್ನು ಸೂಚಿಸುತ್ತದೆ, ನಿಮ್ಮನ್ನು ಅಲ್ಲ.',
        ],
      },
      {
        heading: 'ಅಂಗಡಿ ಮತ್ತು ವಾಟ್ಸಪ್ ಕ್ಲಿಕ್ಕುಗಳು',
        paragraphs: [
          'ಖರೀದಿ ಲಿಂಕ್‌ನ ಕ್ಲಿಕ್ ಅಂಗಡಿಗೆ ಆದ ಕ್ಲಿಕ್ ಆಗಿ ದಾಖಲಾಗುತ್ತದೆ. ಅದು ಆರ್ಡರ್ ಅಲ್ಲ; ನೀವು ಏನು ಖರೀದಿಸಿದಿರಿ ಎಂದು ನಮಗೆ ತಿಳಿಯುವುದಿಲ್ಲ — ಖರೀದಿ ಅಂಗಡಿಯಲ್ಲಿ, ಅಂಗಡಿಯ ಗೋಪ್ಯತಾ ಸೂಚನೆಯಂತೆ ನಡೆಯುತ್ತದೆ.',
          'ವಾಟ್ಸಪ್ ಲಿಂಕ್‌ನ ಕ್ಲಿಕ್ ಕ್ಲಿಕ್ ಆಗಿ ದಾಖಲಾಗುತ್ತದೆ. ನಂತರ ನೀವು ಬರೆಯುವ ಸಂದೇಶ ಖಾಸಗಿ; ಅದರ ವಿಷಯ ಎಂದಿಗೂ ಅಳೆಯಲ್ಪಡುವುದಿಲ್ಲ.',
        ],
      },
      {
        heading: 'ಎಂದಿಗೂ ಕಳುಹಿಸದಿರುವುದು',
        paragraphs: [
          'ಹೆಸರುಗಳು, ಇಮೇಲ್ ವಿಳಾಸಗಳು, ದೂರವಾಣಿ ಸಂಖ್ಯೆಗಳು, ಅಂಚೆ ವಿಳಾಸಗಳು, ಪಾವತಿ ಅಥವಾ ಚೆಕ್‌ಔಟ್ ವಿವರಗಳು, ವಾಟ್ಸಪ್ ಸಂದೇಶದ ವಿಷಯ, ಕೇರ್ ಅಸಿಸ್ಟೆಂಟ್ ಪ್ರಶ್ನೆಗಳು. ದಾಖಲಾದ ವಿಳಾಸದಲ್ಲಿ ಪುಟದ ಪಥ ಮತ್ತು ಅಗತ್ಯ ನಿಯತಾಂಕಗಳು ಮಾತ್ರ; ಉಳಿದೆಲ್ಲವೂ ತೆಗೆದುಹಾಕಲ್ಪಡುತ್ತದೆ.',
        ],
      },
      {
        heading: 'ನಿಮ್ಮ ಆಯ್ಕೆ',
        paragraphs: [
          'ನೀವು ಅನುಮತಿ ನೀಡಿದ ನಂತರವೇ ಮಾಪನ ನಡೆಯುತ್ತದೆ. “ಬೇಡ, ಧನ್ಯವಾದ” ಆಯ್ಕೆ ಮಾಡಿದರೆ ಅನಾಲಿಟಿಕ್ಸ್ ಟ್ಯಾಗ್ ಲೋಡ್ ಆಗುವುದಿಲ್ಲ, ಕುಕೀ ಸಹ ಸೆಟ್ ಆಗುವುದಿಲ್ಲ.',
          'ಆಯ್ಕೆ ಬದಲಾಯಿಸಲು ಪಾದದಲ್ಲಿ “ಕುಕೀ ಸೆಟ್ಟಿಂಗ್‌ಗಳು” ತೆರೆಯಿರಿ. ಹಿಂಪಡೆದರೆ ಅನಾಲಿಟಿಕ್ಸ್ ಕುಕೀಗಳು ಅಳಿಸಲ್ಪಡುತ್ತವೆ ಮತ್ತು ಆ ಪುಟದಲ್ಲಿ ಮುಂದಿನ ಘಟನೆಗಳು ನಿಲ್ಲುತ್ತವೆ.',
        ],
      },
      {
        heading: 'ಸಂಗ್ರಹಣೆ ಮತ್ತು ನಿಮ್ಮ ಹಕ್ಕುಗಳು',
        paragraphs: [
          'Google Analytics ಘಟನಾ ಡೇಟಾವನ್ನು ಆಸ್ತಿಯಲ್ಲಿ ಸೆಟ್ ಮಾಡಿದ ಅವಧಿಯವರೆಗೆ ಇರಿಸುತ್ತದೆ. ನಿಮ್ಮ ಭೇಟಿಯ ಬಗ್ಗೆ ತಿಳಿಯಲು ಅಥವಾ ಅದನ್ನು ಅಳಿಸಲು enquiry@mariyasnaturals.com ಗೆ ಬರೆಯಿರಿ.',
        ],
      },
    ],
    contactHeading: 'ಸಂಪರ್ಕ',
    contactBody:
      'ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್, 4/625 ಕಳತ್ತು ವಾರ್ಡ್, ತಲವಾಡಿ ಸೌತ್ ಎಸ್.ಒ, ಅವಲೂಕ್ಕುನ್ನು ಪಿ.ಒ, ಅಲಪ್ಪುಳ – 688006, ಕೇರಳ. ಇಮೇಲ್ enquiry@mariyasnaturals.com, ಅಥವಾ ವಾಟ್ಸಪ್ +91 90488 88 394.',
  },
};
