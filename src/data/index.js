import prayersData from './prayers.json'
import additionalPrayers from './additional-prayers.js'
import hanumanChalisa from './hanuman-chalisa.js'

// Every image is stored locally in public/images/deities (no third-party requests).
// `credit.url` links to the image's Wikimedia Commons page, which records author and license.
const commons = file => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`
const PD = { license: 'Public domain / सार्वजनिक डोमेन', licenseUrl: null }

const deityMeta = {
  'गणेश': { slug: 'ganesh', label: 'Ganesh / गणेश', pos: '50% 40%', credit: { ...PD, work: 'Ganapati', author: 'Raja Ravi Varma', url: commons('Ganapati1.jpg') } },
  'देवी': { slug: 'devi', label: 'Devi / देवी', pos: '50% 20%', credit: { ...PD, work: 'Mahishasura-mardini', author: 'Ravi Varma Press, c. 1910s', url: commons('Mahishasura-mardini.jpg') } },
  'शिव': { slug: 'shiva', label: 'Shiva / शिव', pos: '50% 30%', credit: { ...PD, work: 'Shiva Parvati', author: 'attributed to Raja Ravi Varma', url: commons('Siva-parvati-by-raja-ravi-varma.jpg') } },
  'राम': { slug: 'rama', label: 'Rama / राम', pos: '50% 30%', credit: { ...PD, work: 'Ramapanchayan', author: 'Raja Ravi Varma (Ravi Varma Press)', url: commons('Ramapanchayan, Ravi Varma Press.jpg') } },
  'Hanuman (हनुमान)': { slug: 'hanuman', label: 'Hanuman / हनुमान', pos: '50% 22%', credit: { ...PD, work: 'Hanuman fetches the herb-bearing mountain', author: 'Ravi Varma Press, 1910s', url: commons("Hanuman fetches the herb-bearing mountain, in a print from the Ravi Varma Press, 1910's.jpg") } },
  'लक्ष्मी': { slug: 'lakshmi', label: 'Lakshmi / लक्ष्मी', pos: '50% 15%', credit: { ...PD, work: 'Goddess Lakshmi (1896)', author: 'Raja Ravi Varma', url: commons('Raja Ravi Varma, Goddess Lakshmi, 1896.jpg') } },
  'हरी': { slug: 'krishna', label: 'Shri Hari / श्रीहरी', pos: '50% 25%', credit: { ...PD, work: 'Venugopal Krishna (oleograph)', author: 'Ravi Varma Press, Malavli/Lonavla, c. 1930s', url: commons('VenugopalKrishna-CGRamanujam-RaviVarmaPressOleographPrint-IndianPainting 976d929e-9cb4-472a-94a2-9dfd59cff9b2 (1).jpg') } },
  'श्रीहरी': { slug: 'thali', label: 'Shri Hari / श्रीहरी', pos: '50% 50%', credit: { work: 'Homemade Maharashtrian Thali', author: 'Smarthem', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', url: commons('Homemade Thali, Maharashtrian Thali.jpg') } },
}

const englishTitles = {
  'marathi-ganapati-aarti': 'Sukhkarta Dukhharta',
  'marathi-devi-aarti': 'Durge Durghat Bhari',
  'marathi-shankar-aarti': 'Lavthavati Vikrala',
  'ganapati-atharvashirsha': 'Ganapati Atharvashirsha',
  'ram-raksha-stotra': 'Shri Ram Raksha Stotra',
  'hanuman-chalisa': 'Hanuman Chalisa',
  'karagre-vasate': 'Karagre Vasate Lakshmi',
  'vadani-kaval-gheta': 'Vadani Kaval Gheta',
  'ghalin-lotangan': 'Ghalin Lotangan',
  'om-jai-jagdish-hare': 'Om Jai Jagdish Hare',
  'jai-ambe-gauri': 'Jai Ambe Gauri',
  'om-jai-shiv-omkara': 'Om Jai Shiv Omkara',
  'aarti-kunj-bihari-ki': 'Aarti Kunj Bihari Ki',
  'shri-ram-stuti': 'Shri Ram Stuti',
  'shiv-tandav-stotram': 'Shiv Tandav Stotram',
  'gayatri-mantra': 'Gayatri Mantra',
  'mahamrityunjaya-mantra': 'Mahamrityunjaya Mantra',
  'shanti-mantra': 'Sarve Bhavantu Sukhinah (Shanti Mantra)',
}

export const categoryLabels = {
  All: 'All / सर्व',
  Aarti: 'Aarti / आरती',
  Stotra: 'Stotra / स्तोत्र',
  Chalisa: 'Chalisa / चालीसा',
  Mantra: 'Mantra / मंत्र',
  'Morning Prayer': 'Morning Prayer / प्रातः स्मरण',
  'Before Meal Prayer': 'Before Meal Prayer / भोजन मंत्र',
}

const base = import.meta.env.BASE_URL

export const prayers = [...prayersData, ...additionalPrayers, hanumanChalisa].map(p => ({
  id: p.id,
  title: p.id === 'hanuman-chalisa' ? 'हनुमान चालीसा' : p.title,
  englishTitle: englishTitles[p.id],
  deity: p.deity,
  deityLabel: deityMeta[p.deity].label,
  category: p.category,
  devanagari: p.devanagari,
  transliteration: p.transliteration,
  lang: p.lang ?? (p.id.startsWith('marathi-') ? 'mr' : 'hi'),
  image: `${base}images/deities/${deityMeta[p.deity].slug}.webp`,
  imageThumb: `${base}images/deities/${deityMeta[p.deity].slug}-thumb.webp`,
  imagePos: deityMeta[p.deity].pos,
  imageCredit: deityMeta[p.deity].credit,
}))
