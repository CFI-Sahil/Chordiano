const fs = require('fs');
const path = require('path');

const songs = [
  {
    id: 'devacha-mahima-varanava',
    title: 'Devacha Mahima Varanava',
    devanagari_title: 'देवाचा महिमा वर्णावा',
    category: 'Praise',
    key: 'C',
    lyricsSource: 'christsquare.com',
    chordSource: 'christsquare.com',
    devanagari: `{start_of_chorus}
[C]देवाचा महिमा वर्णावा, गौरव त्याचा करावा
[F]धन्यवाद देवाला द्यावा, [G]देवाचा महिमा वर्णावा ॥
{end_of_chorus}

{start_of_verse: Verse 1}
[C]पापांची आम्हाला क्षमा करितो
[Am]करुणा कृपेची वृष्टी करितो
[F]सन्मार्गावरी आम्हाला चालवितो
[G]देवाचा अनुभव घ्यावा ॥
{end_of_verse}`,
    roman: `{start_of_chorus}
[C]Devacha mahima varanava, gaurav tyacha karava
[F]Dhanyawad devala dyava, [G]devacha mahima varanava
{end_of_chorus}

{start_of_verse: Verse 1}
[C]Papanchi amhala kshama karito
[Am]Karuna krupechi vrushti karito
[F]Sanmargavari amhala chalavito
[G]Devacha anubhav ghyava
{end_of_verse}`
  },
  {
    id: 'mi-vechile-fulana',
    title: 'Mi Vechile Fulana',
    devanagari_title: 'मी वेचिले फुलांना',
    category: 'Worship',
    key: 'Dm',
    lyricsSource: 'tuneworship.com',
    chordSource: 'tuneworship.com',
    devanagari: `{start_of_verse: Pre-Chorus}
[Dm]मी वेचिले फुलांना,
[Bb]काटे ख्रिस्ता [Dm]मिळाले
[Dm]जखमी करूनी [A]तुजला,
[Dm]मला सर्व रे मिळाले
{end_of_verse}

{start_of_verse: Verse 1}
[Dm]हाती पायी खोल [Bb]तुझिया,
[Gm]रुतले खिळे [Dm]दुधारी
[Dm]मी रोगमुक्त [A]झालो,
[Bb]फटके तुला [Dm]मिळाले
{end_of_verse}

{start_of_chorus}
[Dm]जखमी करूनी [A]तुजला,
[Dm]मला सर्व रे मिळाले
{end_of_chorus}

{start_of_verse: Verse 2}
[Dm]पाहुनी येशू [Bb]तुजला,
[Gm]धिक्कारिले [Dm]जगाने
[Dm]पावे कृपा मी [A]आता,
[Bb]शापच तुला [Dm]मिळाले
{end_of_verse}`,
    roman: `{start_of_verse: Pre-Chorus}
[Dm]Mi vechile fulana,
[Bb]Kate khrista [Dm]midale
[Dm]Jakhmi karuni [A]tujla,
[Dm]Mala sarva re milale
{end_of_verse}

{start_of_verse: Verse 1}
[Dm]Hati paayi khol [Bb]tujhiya,
[Gm]Rutle khile [Dm]dudhari
[Dm]Mi rog mukt [A]zalo,
[Bb]Fatke tula [Dm]midale
{end_of_verse}

{start_of_chorus}
[Dm]Jakhmi karuni [A]tujla,
[Dm]Mala sarva re milale
{end_of_chorus}

{start_of_verse: Verse 2}
[Dm]Pahuni Yeshu [Bb]tujala,
[Gm]Dhikkarile [Dm]jagane
[Dm]Pave kripa mi [A]aata,
[Bb]Shapach tula [Dm]milale
{end_of_verse}`
  },
  {
    id: 'tuzhsa',
    title: 'Tuzhsa Koni Naahi',
    devanagari_title: 'तुझसा कोणी नाही',
    category: 'Worship',
    key: 'E',
    lyricsSource: 'chordsver.com',
    chordSource: 'chordsver.com',
    devanagari: `{start_of_verse: Verse 1}
[E]तुझसा [G#m]कोणी [F#m]नाही,
[A]तुझसा [B]कुठे [E]नाही
[E]विश्वास [G#m]हा [F#m]मनी,
[A]तुझसा [B]कोणी [E]नाही
{end_of_verse}

{start_of_chorus}
[C#m]ख्रिस्त येशू हो [G#m]महिमा तेरी
[A]गाते आकाश, [C#m]गाते ही [G#]धरती
{end_of_chorus}

{start_of_bridge}
[C#m]अंधकारात प्रकाश [A]तू आहे,
[B]तूच मुक्काम तू [E]प्रवास [G#m]रे
[C#m]तू जिथे ना काही [A]कमी आहे,
[B]तुझं नाव ही [E]जीवन रे
{end_of_bridge}`,
    roman: `{start_of_verse: Verse 1}
[E]Tuzhsa [G#m]koni [F#m]naahi,
[A]Tuzhsa [B]kuthey [E]naahi
[E]Vishwas [G#m]ha [F#m]mani,
[A]Tuzhsa [B]koni [E]naahi
{end_of_verse}

{start_of_chorus}
[C#m]Krist Yeshu ho [G#m]mahima teri
[A]Gaate akash, [C#m]gaate hi [G#]dharti
{end_of_chorus}

{start_of_bridge}
[C#m]Andhakarath prakash [A]tu ahey,
[B]Tuch mukkam tu [E]pravas [G#m]re
[C#m]Tu jithey na kahi [A]kamih ahey,
[B]Tuz nav hi [E]jeevan re
{end_of_bridge}`
  },
  {
    id: 'jeevan-ghe-he-majhe-saare',
    title: 'Jeevan Ghe He Majhe Saare',
    devanagari_title: 'जीवन घे हे माझे सारे',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'scribd.com',
    chordSource: 'scribd.com',
    devanagari: `{start_of_chorus}
[G]जीवन घे रे [D]माझे सारे,
[Em]प्रभू [C]अर्पिले,
[G]प्रभू [D]पदी [G]रे
{end_of_chorus}

{start_of_verse: Verse 1}
[G]देव माझा [D]मेंढपाळ,
[Em]माझा करी तो [C]सांभाळ,
[G]तोच माझा [D]रक्षक,
[C]माझा [G]आधार
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Jeevan ghe re [D]majhe saare,
[Em]Prabhu [C]arpile,
[G]Prabhu [D]padi [G]re
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Dev maza [D]mendhpal,
[Em]Maza kari to [C]sambhal,
[G]Toch majha [D]rakshak,
[C]Majha [G]adhar
{end_of_verse}`
  },
  {
    id: 'devachi-satpriti-kiti-mahaniya',
    title: 'Devachi Satpriti Kiti Mahaniya',
    devanagari_title: 'देवाची सत्प्रीती किती महानीय',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'youtube.com',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[G]देवाची सत्प्रीती [C]किती महानीय,
[D]मानवावर तिचा वर्षाव नित्य ही [G]काय
[Em]अगाध प्रेम हे, [C]अपार दया ही,
[D]येशूच्या हृदयी आम्हासाठी [G]वाही
{end_of_chorus}

{start_of_verse: Verse 1}
[G]पापात बुडालेलो [C]आम्ही अजाण,
[D]तारण्यासाठी त्याने दिले स्व-[G]प्राण
[Em]क्रुसावर वाहिला [C]पवित्र तो रक्त,
[D]त्याच्याच द्वारे आपण सर्व [G]मुक्त
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Devachi satpriti [C]kiti mahaniya,
[D]Manavavar ticha varshav nitya hi [G]kay
[Em]Agadh prem he, [C]apar daya hi,
[D]Yeshuchya hrudayi amhasathi [G]vahi
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Papat budalelo [C]amhi ajan,
[D]Taranyasathi tyane dile swa-[G]pran
[Em]Krusavar vahila [C]pavitra to rakta,
[D]Tyachyach dware apan sarva [G]mukta
{end_of_verse}`
  },
  {
    id: 'majhyavar-tujha-prem-ahe-yeshu',
    title: 'Majhyavar Tujha Prem Ahe Yeshu',
    devanagari_title: 'माझ्यावर तुझं प्रेम आहे येशू',
    category: 'Worship',
    key: 'Cm',
    lyricsSource: '947fmtheword.com',
    chordSource: 'chordu.com',
    devanagari: `{start_of_chorus}
[Cm]माझ्यावर तुझं प्रेम आहे,
[Ab]माझ्यावर तुझं प्रेम आहे येशू,
[Fm]माझ्यावर तुझं प्रेम आहे,
[G7]माझ्या प्रेमी [Cm]येशू
{end_of_chorus}

{start_of_verse: Verse 1}
[Cm]तुलाच मी नमन करीन, [Ab]महिमा सर्वदा गाईन,
[Fm]मार्गावर तुझ्या चालत राहीन, [G7]राहणार तुझ्या सानिध्यात
{end_of_verse}`,
    roman: `{start_of_chorus}
[Cm]Majhyavar tujha prem ahe,
[Ab]Majhyavar tujha prem ahe Yeshu,
[Fm]Majhyavar tujha prem ahe,
[G7]Majhya premi [Cm]Yeshu
{end_of_chorus}

{start_of_verse: Verse 1}
[Cm]Tulach mi naman karin, [Ab]mahima sarvada gain,
[Fm]Margavar tujhya chalat rahin, [G7]rahanar tujhya sanidhyat
{end_of_verse}`
  },
  {
    id: 'tu-kiti-kiti-re-sundar',
    title: 'Tu Kiti Kiti Re Sundar',
    devanagari_title: 'तू किती किती रे सुंदर असशील ख्रिस्ता',
    category: 'Worship',
    key: 'C#m',
    lyricsSource: 'youtube.com',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[C#m]तू किती किती रे सुंदर, [F#m]असशील ख्रिस्ता
[B]तू किती किती रे सुंदर, [E]असशील ख्रिस्ता
[C#m]ही तुझीच सृष्टी [F#m]धरणी अंबर,
[G#m]ख्रिस्ता तू किती किती रे सुंदर, [C#m]असशील ख्रिस्ता
{end_of_chorus}

{start_of_verse: Verse 1}
[C#m]झाडांना कळते [F#m]तुझ्या ऋतूंची वाणी,
[B]गातात पाखरे [E]तुझीच मंजुळ गाणी
[A]गातात सुवार्ता [F#m]तुझी निरंतर ख्रिस्ता,
[G#m]ख्रिस्ता तू किती किती रे सुंदर, [C#m]असशील ख्रिस्ता
{end_of_verse}

{start_of_verse: Verse 2}
[C#m]वेलीवर हिरव्या [F#m]फुल उमलते कैसे,
[B]आकाश रोजचे [E]रंग बदलते कैसे
[A]ही तुझीच किमया [F#m]नयन मनोहर ख्रिस्ता,
[G#m]ख्रिस्ता तू किती किती रे सुंदर, [C#m]असशील ख्रिस्ता
{end_of_verse}`,
    roman: `{start_of_chorus}
[C#m]Tu kiti kiti re sundar, [F#m]asshil Khrista
[B]Tu kiti kiti re sundar, [E]asshil Khrista
[C#m]Hi tuzhich srushti [F#m]dharani ambar,
[G#m]Khrista tu kiti kiti re sundar, [C#m]asshil Khrista
{end_of_chorus}

{start_of_verse: Verse 1}
[C#m]Jhadanna kalate [F#m]tuzhya ritunchi vani,
[B]Gaatat pakhare [E]tuzhich manjul gani
[A]Gaatat suvarta [F#m]tuzhi nirantar Khrista,
[G#m]Khrista tu kiti kiti re sundar, [C#m]asshil Khrista
{end_of_verse}

{start_of_verse: Verse 2}
[C#m]Velivar hiravya [F#m]phul umalate kaise,
[B]Akash rojache [E]rang badalate kaise
[A]Hi tuzhich kimaya [F#m]nayan manohar Khrista,
[G#m]Khrista tu kiti kiti re sundar, [C#m]asshil Khrista
{end_of_verse}`
  },
  {
    id: 'he-yeshu-raja-hoto-tula-mi-samarpan',
    title: 'He Yeshu Raja Hoto Tula Mi Samarpan',
    devanagari_title: 'हे येशू राजा येशू होतो तूला मी समर्पण',
    category: 'Worship',
    key: 'Bbm',
    lyricsSource: 'youtube.com',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[Bbm]हे येशू राजा येशू, होतो [F#]तूला मी समर्पण
[Db]पापी मम जीवनाचे, होऊ दे [Ebm]परिवर्तन
हा हाल्लेलूया [Bbm]आमीन
{end_of_chorus}

{start_of_verse: Verse 1}
[Bbm]पापाने मन बरबटले, मी [F#]करूं नये ते केले
[Db]अगणित चुकांनी माझे, बरबाद [Ebm]जीवन केले
[Bbm]मी आलो पश्चातापे, करीतो मी [F#]तन-मन अर्पण,
[Db]पापी मम जीवनाचे, होऊ दे [Bbm]परिवर्तन
{end_of_verse}

{start_of_verse: Verse 2}
[Bbm]हृदयात तूच ही वसावा, [F#]ओठावर तूच असावा
[Db]मी पाहीन जिकडे तिकडे, प्रभु [Ebm]ख्रिस्ता तूच दिसावा
[Bbm]प्रभु ख्रिस्ता तुझ्यामधे हे, एकरूप [F#]व्हावे जीवन,
[Db]पापी मम जीवनाचे, होऊ दे [Bbm]परिवर्तन
{end_of_verse}`,
    roman: `{start_of_chorus}
[Bbm]He Yeshu raja Yeshu, hoto [F#]tula mi samarpan
[Db]Papi mam jivanache, hou de [Ebm]parivartan
Ha hallelujah [Bbm]amen
{end_of_chorus}

{start_of_verse: Verse 1}
[Bbm]Papane man barbatle, mi [F#]karu naye te kele
[Db]Aganit chukanni majhe, barbad [Ebm]jivan kele
[Bbm]Mi alo pashchatape, karito mi [F#]tan-man arpan,
[Db]Papi mam jivanache, hou de [Bbm]parivartan
{end_of_verse}

{start_of_verse: Verse 2}
[Bbm]Hrudayat tuch hi vasava, [F#]othavar tuch asava
[Db]Mi pahin jikde tikde, Prabhu [Ebm]Khrista tuch disava
[Bbm]Prabhu Khrista tujhyamadhe he, ekrup [F#]vhave jivan,
[Db]Papi mam jivanache, hou de [Bbm]parivartan
{end_of_verse}`
  },
  {
    id: 'deva-tujhya-charani-jamlo',
    title: 'Deva Tujhya Charani Jamlo',
    devanagari_title: 'देवा तुझ्या चरणी जमलो',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'youtube.com',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[G]देवा तुझ्या चरणी [C]जमलो आम्ही मिळोनी
[G]देवा तुझ्या चरणी [D7]जमलो आम्ही [G]मिळोनी
{end_of_chorus}

{start_of_verse: Verse 1}
[G]स्वर्ग हे सिंहासन [C]पृथ्वी हे पादपीठ
[Em]त्यावरी राज्य करी तू [D7]समर्थ सामर्थ्य-[G]वान
{end_of_verse}

{start_of_verse: Verse 2}
[G]करितो आम्ही स्तवनी [C]उंचावितो हे हात
[Em]तुझ्याच नावाचा जयजयकार [D7]असो सर्व-[G]दा
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Deva tujhya charani [C]jamlo amhi miloni
[G]Deva tujhya charani [D7]jamlo amhi [G]miloni
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Swarg he sinhasan [C]prithvi he padapith
[Em]Tyavari rajya kari tu [D7]samarth samarth-[G]wan
{end_of_verse}

{start_of_verse: Verse 2}
[G]Karito amhi stavani [C]unchavito he hat
[Em]Tujhyach navacha jayjaykar [D7]aso sarva-[G]da
{end_of_verse}`
  },
  {
    id: 'kiti-god-kiti-re-god-naam',
    title: 'Kiti God Kiti Re God Naam',
    devanagari_title: 'किती गोड किती रे गोड नाम तव वाटे',
    category: 'Worship',
    key: 'D',
    lyricsSource: 'sdahymnalsongs.com',
    chordSource: 'chordu.com',
    devanagari: `{start_of_chorus}
[D]किती गोड ! किती रे गोड ! नाम तव [G]वाटे,
मन [A]प्रेमरसाच्या उले खळखळा-[D]टें ॥
{end_of_chorus}

{start_of_verse: Verse 1}
[D]सहवास पुरे तव ह्यास, स्वर्ग मग [G]येशू,
नच [A]दुजा, दाखवी चरण तुझे आ-[D]शू ॥
{end_of_verse}

{start_of_verse: Verse 2}
[D]हृत्पटीं तुझी गोमटी मूर्ति वस-[G]लेली,
ती [A]उभीच माझ्यापुढें असो के-[D]ली ॥
{end_of_verse}

{start_of_verse: Verse 3}
[D]तूं प्रेम मूर्त तूं प्रेम प्रेम तूं दे-[G]वा !
प्रभु, [A]रुपा येशी धरून, येशू नां-[D]वा ॥
{end_of_verse}

{start_of_verse: Verse 4}
[D]मन्मना एक वासना, तुझ्यासह जा-[G]वें
आयु [A]येथलें तुझेंच तें व्हा-[D]वें ॥
{end_of_verse}`,
    roman: `{start_of_chorus}
[D]Kiti God! Kiti re God! Naam tav [G]vaate,
Man [A]premrasachya ule khalkhala-[D]te
{end_of_chorus}

{start_of_verse: Verse 1}
[D]Sahavas pure tav hyas, swarga mag [G]Yeshu,
Nach [A]duja, dakhvi charan tujhe aa-[D]shu
{end_of_verse}

{start_of_verse: Verse 2}
[D]Hrutpati tuji gomti murti vas-[G]leli,
Ti [A]ubhich majhyapudhe aso ke-[D]li
{end_of_verse}

{start_of_verse: Verse 3}
[D]Tu prem murt tu prem prem tu de-[G]va!
Prabhu, [A]rupa yeshi dharun, Yeshu na-[D]va
{end_of_verse}

{start_of_verse: Verse 4}
[D]Manmana ek vasna, tujhyasah ja-[G]ve,
Aayu [A]yethle tujhech te wha-[D]ve
{end_of_verse}`
  },
  {
    id: 'tujhi-stuti-karto',
    title: 'Tujhi Stuti Karto',
    devanagari_title: 'तुझी स्तुती करतो उपासना करतो',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'youtube.com',
    chordSource: 'youtube.com',
    devanagari: `{start_of_chorus}
[G]तुझी स्तुती करतो, [D]उपासना करतो
[Em]हृदयातुनी मी [C]करतो
[G]माझ्या श्वासामध्ये [D]तुझे नाव असो
[Em]तुझी स्तुती करतो, [C]उपासना करतो
{end_of_chorus}

{start_of_verse: Verse 1}
[G]जिथे माझी [D]दृष्टी जाई
[Em]तेथे तुझी [C]स्तुती असो
[G]सर्व जगताचा [D]रक्षक प्रभू तू
[Em]हे येशू [C]तूच तू
{end_of_verse}

{start_of_verse: Verse 2}
[G]सुखात व दुःखात [D]सोबती तू आहे
[Em]प्रारंभी अंती [C]नाव तुझे रे
[G]माझ्या जीवनाचा [D]आधार तू
[Em]हे प्रभू [C]तूच तू
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Tujhi stuti karto, [D]Upasana karto
[Em]Hridayatuni mi [C]karto
[G]Majhya swasa madhe [D]tujha naav aso
[Em]Tujhi stuti karto, [C]Upasana karto
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Jithe maajhi [D]drishti jaayi
[Em]Tethe tujhi [C]stuti aso
[G]Sarva jagtacha [D]rakshak prabhu tu
[Em]Hai Yeshu [C]tuch tu
{end_of_verse}

{start_of_verse: Verse 2}
[G]Sukhaat va dukhat [D]sobati tu ahe
[Em]Prarambhi anti [C]naav tujhe re
[G]Majha jeevanacha [D]aadhaar tu
[Em]Hai prabhu [C]tuch tu
{end_of_verse}`
  },
  {
    id: 'prabhuji-tav-thor-namala',
    title: 'Prabhuji Tav Thor Namala',
    devanagari_title: 'प्रभुजी तव थोर नामाला स्तवन वंदन करितो',
    category: 'Worship',
    key: 'C',
    lyricsSource: 'geetkiseva.in',
    chordSource: 'geetkiseva.in',
    devanagari: `{start_of_chorus}
[C]प्रभुजी तव थोर नामाला, [F]स्तवन-वंदन [C]करितो
[F]अनंत पित्या तव अनुग्रहाला, [G]स्मरुनी आम्ही [C]वंदितो
{end_of_chorus}`,
    roman: `{start_of_chorus}
[C]Prabhuji tav thor namala, [F]stavan-vandan [C]karito
[F]Anant Pitya tav anugrahala, [G]smaruni amhi [C]vandito
{end_of_chorus}`
  },
  {
    id: 'tujhyavina-mala-koni-naahi',
    title: 'Tujhyavina Mala Koni Naahi',
    devanagari_title: 'तुझ्याविना मला कोणी नाही',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'joashthomson.com',
    chordSource: 'chordu.com',
    devanagari: `{start_of_chorus}
[G]तुझ्याविना मला [C]कोणी नाही
[D]येशू माझ्या हृदयाचा राजा [G]तूच आहेस
[G]तुझ्याविना मला [C]कोणी नाही
[D]येशू माझे जीवन तुझ्या [G]चरणी आहे
{end_of_chorus}

{start_of_verse: Verse 1}
[G]तुझ्या प्रितीत विसावे [Em]माझा जीव
[C]तुझ्या वचनाने उजळते [D]माझी वाट
[G]तूच आधार, तूच [Em]माझे गीत
[C]तूच आहेस [D]माझा तारक [G]प्रभू
{end_of_verse}

{start_of_verse: Verse 2}
[G]तुझ्या कृपेने मिळाली [Em]शांती
[C]तुझ्या प्रितीने मोडली [D]बंधने
[G]तुझ्या रक्ताने झाली [Em]सुटका
[C]तुझ्या नांवात [D]आहे विजय [G]माझा
{end_of_verse}

{start_of_bridge}
[C]हात उंचावू, [D]स्तुती गाऊ
[Em]जय जयकार — प्रभुच्या [G]नांवाचा
[C]सर्वांना सांगू, [D]महिमा गाऊ
[Em]येशू मसीह — [D]तारणहा-[G]राचा
{end_of_bridge}`,
    roman: `{start_of_chorus}
[G]Tujhyavina mala [C]koni naahi
[D]Yeshu maajhya hrudayacha raaja [G]tooch aahes
[G]Tujhyavina mala [C]koni naahi
[D]Yeshu maajhe jeevan tujhya [G]charani aahe
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Tujhya preetit visaave [Em]maazha jeev
[C]Tujhya vachanane ujalate [D]maazhi vaat
[G]Tooch aadhaar, tooch [Em]maazhe geet
[C]Tooch aahes [D]maazha taarak [G]Prabhu
{end_of_verse}

{start_of_verse: Verse 2}
[G]Tujhya krupene milaali [Em]shaanti
[C]Tujhya preetine modali [D]bandhane
[G]Tujhya raktane jhaali [Em]sutaka
[C]Tujhya naavaat [D]aahe vijay [G]maazha
{end_of_verse}

{start_of_bridge}
[C]Haath unchaavu, [D]stuti gaau
[Em]Jay jaykaar — Prabhuchya [G]naavaacha
[C]Sarvaanna saangu, [D]mahima gaau
[Em]Yeshu Masih — [D]taaranhaa-[G]raacha
{end_of_bridge}`
  },
  {
    id: 'avinashi-sukh-te-maj-pamarala',
    title: 'Avinashi Sukh Te Maj Pamarala',
    devanagari_title: 'अविनाशी सुख तें मज पामराला',
    category: 'Worship',
    key: 'C',
    lyricsSource: 'sdahymnalsongs.com',
    chordSource: 'sdahymnalsongs.com',
    devanagari: `{start_of_chorus}
[C]अविनाशी सुख तें मज [F]पामराला,
प्रभू [G]देई, तर शोक करू मी [C]कशाला ?
{end_of_chorus}

{start_of_verse: Verse 1}
[C]स्वर्गी नसे दुःख, मरणाचि [F]वार्ता,
परि [G]प्रीति, सुख शांती प्रभुची म-[C]नाला
{end_of_verse}

{start_of_verse: Verse 2}
[C]तेथें, तहान, भूक लागे न [F]कांही,
पर [G]प्रीति, प्रभु ह्याच संजीव-[C]नाला
{end_of_verse}`,
    roman: `{start_of_chorus}
[C]Avinashi sukh te maj [F]pamarala,
Prabhu [G]dei, tar shok karu mi [C]kashala?
{end_of_chorus}

{start_of_verse: Verse 1}
[C]Swargi nase dukh, maranachi [F]varta,
Pari [G]priti, sukh shanti prabhuchi ma-[C]nala
{end_of_verse}

{start_of_verse: Verse 2}
[C]Tethe, tahan, bhuk lage na [F]kanhi,
Par [G]priti, prabhu hyach sanjiva-[C]nala
{end_of_verse}`
  },
  {
    id: 'mala-mukta-karnya-papatuni',
    title: 'Mala Mukta Karnya Papatuni',
    devanagari_title: 'मला मुक्त करण्या पापातूनी',
    category: 'Worship',
    key: 'E',
    lyricsSource: 'stutigeete.in',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[E]मला मुक्त करण्या [A]पापातूनी,
[B]येशू रक्त वाहिले [E]तुझ्या देहातुनी
{end_of_chorus}

{start_of_verse: Verse 1}
[E]कुकर्म केले मी [A]या हाताने,
[C#m]जखडले हात तुझे [F#m]खिळ्यांने
[B]पवित्र शास्त्र माझ्या हाती [E]देऊनी
{end_of_verse}

{start_of_verse: Verse 2}
[E]मार्ग चुकलो मी [A]मेंढरापरी,
[C#m]विंधीले पाय तुझे [F#m]क्रूसावरी
[B]खऱ्या जीवनाची वाट मला [E]दावूनी
{end_of_verse}`,
    roman: `{start_of_chorus}
[E]Mala mukta karnya [A]papatuni,
[B]Yeshu rakta vahile [E]tuzya dehatuni
{end_of_chorus}

{start_of_verse: Verse 1}
[E]Kukarma kele mi [A]ya hatane,
[C#m]Jakhadle haat tuzhe [F#m]khilyane
[B]Pavitra Shastra mazya hati [E]deuni
{end_of_verse}

{start_of_verse: Verse 2}
[E]Marg chukalo mi [A]mendharapari,
[C#m]Vindhile paay tuzhe [F#m]krusavari
[B]Kharya jivanachi vaat mala [E]davuni
{end_of_verse}`
  },
  {
    id: 'jivnat-mazhya-ye-na',
    title: 'Jivnat Mazhya Ye Na',
    devanagari_title: 'जीवनात माझ्या ये ना',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'stutigeete.in',
    chordSource: 'stutigeete.in',
    devanagari: `{start_of_chorus}
[G]जीवनात माझ्या ये ना, [C]येना माझ्या मनात ये ना
[D]येना येशू [G]येना येशू
{end_of_chorus}

{start_of_verse: Verse 1}
[G]अभिषेकाने तुझ्या [Em]मला तू भर ना
[C]अंधारात जीवन हे [D]प्रकाश तू कर ना
[G]स्पर्श मला कर ये ना, [C]मिठीत मला घे येना
[D]येना येशू [G]येना येशू
{end_of_verse}

{start_of_verse: Verse 2}
[G]तुझ्या कडे मी आलो, [Em]दुःख माझं हे घेऊन
[C]जगाचे आहे मजला, [D]सोबत तुझ्या शुद्ध होऊन
[G]शुद्ध मला कर ये ना, [C]प्रितीने भर येना
[D]येना येशू [G]येना येशू
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Jivnat mazhya ye na, [C]yena mazhya manat ye na
[D]Yena Yeshu [G]yena Yeshu
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Abhishekane tuzhya [Em]mala tu bhar na
[C]Andharat jivan he [D]prakash tu kar na
[G]Sparsh mala kar ye na, [C]mithit mala ghe yena
[D]Yena Yeshu [G]yena Yeshu
{end_of_verse}

{start_of_verse: Verse 2}
[G]Tuzhya kade mi alo, [Em]duhkh mazh he gheun
[C]Jagache ahe mazla, [D]sobat tuzhya shuddha houn
[G]Shuddha mala kar ye na, [C]pritine bhar yena
[D]Yena Yeshu [G]yena Yeshu
{end_of_verse}`
  },
  {
    id: 'ved-lagla-yeshucha-premach',
    title: 'Ved Lagla Yeshucha Premach',
    devanagari_title: 'वेड लागलं येशुच्या प्रेमाच',
    category: 'Worship',
    key: 'C',
    lyricsSource: 'stutigeete.in',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[C]वेड लागलं मला वेड लागलं
[F]येशूच्या प्रेमाचे [G]वेड लाग-[C]लं
{end_of_chorus}

{start_of_verse: Verse 1}
[C]कोणी करणार नाही, [F]कधी होणार नाही
[G]अशी केलीस तू [C]प्रीती
[Am]केलीस तू [F]आम्हावर [C]प्रीती
{end_of_verse}`,
    roman: `{start_of_chorus}
[C]Ved lagla mala ved lagla
[F]Yeshucha premache [G]ved lag-[C]la
{end_of_chorus}

{start_of_verse: Verse 1}
[C]Koni karnar nahi, [F]kadhi honar nahi
[G]Ashi kelis tu [C]preeti
[Am]Kelis tu [F]aamhavar [C]preeti
{end_of_verse}`
  },
  {
    id: 'yeshu-majha-mendhpal',
    title: 'Yeshu Majha Mendhpal',
    devanagari_title: 'येशू माझा मेंढपाळ',
    category: 'Praise',
    key: 'G',
    lyricsSource: 'christsquare.com',
    chordSource: 'chordu.com',
    devanagari: `{start_of_verse: Verse 1}
[G]येशू माझा मेंढपाळ, आम्ही त्याची मेंढरे
[G]हिरव्या कुरणात आम्हाला चारीतो
{end_of_verse}

{start_of_chorus}
[G]सुंदर डोंगरावरूनी नेतो, ओ हो हो
[C]मंजूळ झरण्याचे पाणी पाजतो, ओ हो हो
[D]मार्गात रक्षण आमुचे करतो, ओ हो हो
[G]सैतानापासून दूर ठेवतो, ओ हो हो
{end_of_chorus}

{start_of_bridge}
[Em]भिणार नाही आम्ही आता कुणाला
[C]ख्रिस्तच आहे अमुच्या संगतीला
[D]हालेलुया आमेन [G]
{end_of_bridge}`,
    roman: `{start_of_verse: Verse 1}
[G]Yeshu majha mendhpal, amhi tyachi mendhare
[G]Hirvya kurnat amhala charito
{end_of_verse}

{start_of_chorus}
[G]Sundar dongravaruni neto, o ho ho
[C]Manjul jharanyache pani pajato, o ho ho
[D]Margat rakshan amuche karato, o ho ho
[G]Saitanapasun dur thevato, o ho ho
{end_of_chorus}

{start_of_bridge}
[Em]Bhinar nahi amhi ata kunala
[C]Khristach aahe amuchya sangatila
[D]Haleluya Amen [G]
{end_of_bridge}`
  },
  {
    id: 'upakar-tuzhe-kase-visru-mi',
    title: 'Upakar Tuzhe Kase Visru Mi',
    devanagari_title: 'उपकार तुझे कसे विसरू मी',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'youtube.com',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[G]उपकार तुझे कसे विसरू मी,
[C]प्रभूराया [D]
[Em]तू दिलेला हा [Bm]जीवना,
[C]तुझ्याच चरणी [D]अर्पिला मी [G]देवा
{end_of_chorus}

{start_of_verse: Verse 1}
[G]अंधारात होतो मी, [D]प्रकाश दिलास तू,
[C]हरवलो होतो मी, [D]मार्ग दाखवलास [G]तू
[Em]संकटाच्या समयी, [Bm]हात धरलास तू,
[C]माझ्या प्रत्येक श्वासात, [D]नाव तुझेच [G]प्रभू
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Upakar tuze kase visaru mi,
[C]Prabhuraya [D]
[Em]Tu dilela ha [Bm]jivana,
[C]Tuzyach charani [D]arpila mi [G]deva
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Andharat hoto mi, [D]prakash dilas tu,
[C]Harwalo hoto mi, [D]marg dakhawalas [G]tu
[Em]Sankatachya samayi, [Bm]hath dharalas tu,
[C]Mazhya pratyek shwasat, [D]nav tujech [G]prabhu
{end_of_verse}`
  },
  {
    id: 'raja-yeshu-aala',
    title: 'Raja Yeshu Aala',
    devanagari_title: 'राजा येशू आला',
    category: 'Praise',
    key: 'E',
    lyricsSource: 'pentecostalhymns.com',
    chordSource: 'pentecostalhymns.com',
    devanagari: `{start_of_chorus}
[E]राजा येशू आला, [A]राजा येशू आला
[B]सैतानाला जिंकायाला [E]राजा येशू आला
{end_of_chorus}

{start_of_verse: Verse 1}
[E]घालवूनी पापे [A]आणि दुःखे घोर
[B]पूर्ण शांती द्यावयाला [E]राजा येशू आला
{end_of_verse}

{start_of_verse: Verse 2}
[E]आनंदी आनंद [A]झालो पापमुक्त
[B]मला शुद्ध करायाला [E]राजा येशू आला
{end_of_verse}

{start_of_verse: Verse 3}
[E]वधस्तंभावरी [A]प्राण देता झाला
[B]जगताचा त्राता झाला [E]राजा येशू आला
{end_of_verse}

{start_of_verse: Verse 4}
[E]राजांचा तो राजा [A]प्रभूंचा तो प्रभू
[B]बोला सारे जय जय बोला [E]राजा येशू आला
{end_of_verse}`,
    roman: `{start_of_chorus}
[E]Raja Yeshu aala, [A]Raja Yeshu aala
[B]Saitaanaala jinkaayaalaa, [E]Raja Yeshu aala
{end_of_chorus}

{start_of_verse: Verse 1}
[E]Ghaalavuuni paape [A]aaNi duhkhe ghor
[B]PuRN shaanti dyaavayaalaa, [E]Raja Yeshu aala
{end_of_verse}

{start_of_verse: Verse 2}
[E]Aanandi aanand [A]zhaalo paapmukta
[B]Mala shuddha karaayaalaa, [E]Raja Yeshu aala
{end_of_verse}

{start_of_verse: Verse 3}
[E]Vadhastambhaavari [A]praan deta zhaala
[B]Jagataacha traata zhaala, [E]Raja Yeshu aala
{end_of_verse}

{start_of_verse: Verse 4}
[E]Raajaanchaa to raaja, [A]Prabhooncha to prabhu
[B]Bola saare jay jay bola, [E]Raja Yeshu aala
{end_of_verse}`
  },
  {
    id: 'shanti-de-bal-de-va-arogya-de',
    title: 'Shanti De Bal De Va Arogya De',
    devanagari_title: 'शांती दे बळ दे व आरोग्य दे',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'geetkiseva.in',
    chordSource: 'geetkiseva.in',
    devanagari: `{start_of_chorus}
[G]शांती दे, बळ दे व [C]आरोग्य दे
[D]येशू तू आम्हावर [G]कृपा करी
{end_of_chorus}

{start_of_verse: Verse 1}
[G]संकटात तू आमचा [Bm]सहारा
[C]चरणी तुझ्या आम्हाला [D]विश्रांती मिळे
[G]सुख शांतीने भर [Bm]आमचे जीवन
[C]तुझे प्रेम हे [D]आम्हाप्रती [G]असे
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Shanti de, bal de va [C]arogya de
[D]Yeshu tu aamhavar [G]krupa kari
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Sanktat tu aamcha [Bm]sahara
[C]Charni tujhya aamhala [D]vishranti mile
[G]Sukh shantine bhar [Bm]aamche jeevan
[C]Tujhe prem he [D]aamhaprati [G]ase
{end_of_verse}`
  },
  {
    id: 'swargatun-to-mazyasathi',
    title: 'Swargatun To Mazyasathi',
    devanagari_title: 'स्वर्गातून तो माझ्यासाठी',
    category: 'Praise',
    key: 'G',
    lyricsSource: 'youtube.com',
    chordSource: 'scribd.com',
    devanagari: `{start_of_chorus}
[G]स्वर्गातून तो माझ्यासाठी, [D]हो परममित्र आला
[Em]स्वर्गातून तो माझ्यासाठी, [C]हो परममित्र आला
{end_of_chorus}

{start_of_verse: Verse 1}
[G]पापाच्या बंधनातून, [D]मला सोडवण्याला
[C]जीवन नवीन द्यायला, [G]येशू माझा आला
{end_of_verse}

{start_of_bridge}
[Em]हालेलुयाह, हालेलुयाह, [Bm]येशूला मान देऊया
[C]त्याचीच स्तुती गाऊया, [D]सर्वकाळ सर्वदा
{end_of_bridge}`,
    roman: `{start_of_chorus}
[G]Swargaatun to mazyasathi, [D]ho parammitra ala
[Em]Swargaatun to mazyasathi, [C]ho parammitra ala
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Paapachya bandhanatun, [D]mala sodavnyala
[C]Jeevan naveen dyayala, [G]Yeshu maza ala
{end_of_verse}

{start_of_bridge}
[Em]Hallelujah, Hallelujah, [Bm]Yeshula maan deuya
[C]Tyachich stuti gauya, [D]sarvkaal sarvda
{end_of_bridge}`
  },
  {
    id: 'jagi-tarak-janma-aala',
    title: 'Jagi Tarak Janma Aala',
    devanagari_title: 'जगी तारक जन्मा आला',
    category: 'Praise',
    key: 'G',
    lyricsSource: 'yeshukimahima.in',
    chordSource: 'ultimate-guitar.com',
    devanagari: `{start_of_chorus}
[G]जगी तारक जन्मा आला,
[C]चला पाहु चला हो [D]त्याला
[G]जगी तारक जन्मा आला,
[C]चला पाहु चला हो [G]त्याला
{end_of_chorus}

{start_of_verse: Verse 1}
[G]नृप वैभव घेऊन नाही,
[C]की अन्य अलौकिक [D]काही
तो [Em]दीनच जन्मा आला,
[C]जगी दिना [D]तारायला
{end_of_verse}

{start_of_verse: Verse 2}
[G]हे आकाशातुन खालि,
[C]नवजिवन हो उडी [D]घाली
घ्या [Em]देही साठवुन याला,
[C]जय येशु [D]जय जय बोला
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Jagi tarak janma aala,
[C]Chala pahu chala ho [D]tyala
[G]Jagi tarak janma aala,
[C]Chala pahu chala ho [G]tyala
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Nrup vaibhav gheun naahi,
[C]Ki any alaukik [D]kaahi
To [Em]dinchh janma aala,
[C]Jagi dina [D]tarayala
{end_of_verse}

{start_of_verse: Verse 2}
[G]He aakashatun khali,
[C]Navjivan ho udi [D]ghali
Gya [Em]dehi sathavun yaala,
[C]Jai yeshu [D]jay jay bola
{end_of_verse}`
  },
  {
    id: 'aaj-dhanya-dhanya-mi-zalo',
    title: 'Aaj Dhanya Dhanya Mi Zalo',
    devanagari_title: 'आज धन्य धन्य मी झालो',
    category: 'Praise',
    key: 'Bb',
    lyricsSource: 'youtube.com',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[Bb]आज धन्य धन्य मी झालो,
[Eb]येशू राजा मला भेटला
{end_of_chorus}

{start_of_verse: Verse 1}
[Bb]भाराक्रांत कष्टी मी, गेलो येशू जवळी
[Eb]त्याने सर्व माझा [Bb]भार वहिला,
[Eb]येशू राजा मला भेटला
{end_of_verse}

{start_of_verse: Verse 2}
[Bb]संकटाच्या समयी, हाक त्याला मारली
[Eb]हाक ऐकताच [Bb]धावुनी आला,
[Eb]येशू राजा मला भेटला
{end_of_verse}`,
    roman: `{start_of_chorus}
[Bb]Aaj dhanya dhanya mi zalo,
[Eb]Yeshu raja mala bhetla
{end_of_chorus}

{start_of_verse: Verse 1}
[Bb]Bharakrant kashti mi, gelo Yeshu javali
[Eb]Tyane sarva maja [Bb]bhaar vahila,
[Eb]Yeshu raja mala bhetla
{end_of_verse}

{start_of_verse: Verse 2}
[Bb]Sankatachya samayi, haak tyala marali
[Eb]Haak aikthach [Bb]dhavuni ala,
[Eb]Yeshu raja mala bhetla
{end_of_verse}`
  },
  {
    id: 'gain-mi-upkar-tujhe-he-prabhuraya',
    title: 'Gain Mi Upkar Tujhe He Prabhuraya',
    devanagari_title: 'गाईन मी उपकार तुझे हे प्रभूराया',
    category: 'Worship',
    key: 'G',
    lyricsSource: 'youtube.com',
    chordSource: 'chordify.net',
    devanagari: `{start_of_chorus}
[G]गाईन मी उपकार तुझे हे [C]प्रभूराया,
हे प्रभूराया [D]आ... आ...
[G]गाईन मी उपकार तुझे हे [C]प्रभूराया
[G]तुझं बिन मजला नाही [D]कोणी रे हे प्रभूराया,
हे प्रभूराया [G]आ... आ...
{end_of_chorus}

{start_of_verse: Verse 1}
[G]माझ्या याहोवा, माझ्या प्रभू, [C]तू माझा आधार
[D]गाईन मी उपकार तुझे हे [G]प्रभूराया
[G]माझ्या जीवाचे नाही कोणी रे हे प्रभूराया,
हे प्रभूराया [D]आ... आ... [G]
{end_of_verse}`,
    roman: `{start_of_chorus}
[G]Gain mi upkar tujhe he [C]Prabhuraya,
He Prabhuraya [D]aa... aa...
[G]Gain mi upkar tujhe he [C]Prabhuraya
[G]Tujh bin majla nahi [D]koni re he Prabhuraya,
He Prabhuraya [G]aa... aa...
{end_of_chorus}

{start_of_verse: Verse 1}
[G]Majhya Yahova, majhya Prabhu, [C]tu majha adhar
[D]Gain mi upkar tujhe he [G]Prabhuraya
[G]Majhya jivache nahi koni re he Prabhuraya,
He Prabhuraya [D]aa... aa... [G]
{end_of_verse}`
  }
];

const outDir = path.join(process.cwd(), 'src', 'songs', 'marathi');
fs.mkdirSync(outDir, { recursive: true });

const manifest = [];
for (const s of songs) {
  const content = `{title: ${s.title}}
{devanagari_title: ${s.devanagari_title}}
{language: Marathi}
{category: ${s.category}}
{key: ${s.key}}

${s.devanagari}

{start_of_roman}
${s.roman}
{end_of_roman}
`;
  // Check balanced brackets
  let depth = 0;
  for (const ch of content) {
    if (ch === '[') depth++;
    if (ch === ']') depth--;
    if (depth < 0) throw new Error(`Unbalanced ] in ${s.id}`);
  }
  if (depth !== 0) throw new Error(`Unbalanced [ in ${s.id}`);

  fs.writeFileSync(path.join(outDir, `${s.id}.cho`), content, 'utf8');
  manifest.push({
    id: s.id,
    title: s.title,
    language: 'Marathi',
    key: s.key,
    lyricsSource: s.lyricsSource,
    chordSource: s.chordSource
  });
}

fs.writeFileSync(path.join(process.cwd(), 'scripts', 'manifest-marathi-200.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log(`Successfully wrote ${songs.length} Marathi .cho files and scripts/manifest-marathi-200.json`);
