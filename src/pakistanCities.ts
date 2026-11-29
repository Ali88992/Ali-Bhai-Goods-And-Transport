export interface PakistanCity {
  id?: string
  name: string
  province: string
  urdu?: string
  aliases?: string[]
  district?: string
  type?: string
  latitude?: number
  longitude?: number
}

export const pakistanCities: PakistanCity[] = [
  { name: 'Islamabad', province: 'Islamabad Capital Territory', urdu: 'اسلام آباد' },
  { name: 'Rawalpindi', province: 'Punjab', urdu: 'راولپنڈی' },
  { name: 'Lahore', province: 'Punjab', urdu: 'لاہور' },
  { name: 'Faisalabad', province: 'Punjab', urdu: 'فیصل آباد' },
  { name: 'Multan', province: 'Punjab', urdu: 'ملتان' },
  { name: 'Gujranwala', province: 'Punjab', urdu: 'گوجرانوالہ' },
  { name: 'Sialkot', province: 'Punjab', urdu: 'سیالکوٹ' },
  { name: 'Gujrat', province: 'Punjab', urdu: 'گجرات' },
  { name: 'Jhelum', province: 'Punjab', urdu: 'جہلم' },
  { name: 'Sargodha', province: 'Punjab', urdu: 'سرگودھا' },
  { name: 'Sahiwal', province: 'Punjab', urdu: 'ساہیوال' },
  { name: 'Bahawalpur', province: 'Punjab', urdu: 'بہاولپور' },
  { name: 'Rahim Yar Khan', province: 'Punjab', urdu: 'رحیم یار خان' },
  { name: 'Dera Ghazi Khan', province: 'Punjab', urdu: 'ڈیرہ غازی خان' },
  { name: 'Vehari', province: 'Punjab', urdu: 'وہاڑی' },
  { name: 'Burewala', province: 'Punjab', urdu: 'بورے والا' },
  { name: 'Kasur', province: 'Punjab', urdu: 'قصور' },
  { name: 'Okara', province: 'Punjab', urdu: 'اوکاڑا' },
  { name: 'Pakpattan', province: 'Punjab', urdu: 'پاکپتن' },
  { name: 'Khanewal', province: 'Punjab', urdu: 'خانیوال' },
  { name: 'Lodhran', province: 'Punjab', urdu: 'لودھراں' },
  { name: 'Mian Channu', province: 'Punjab', urdu: 'مياں چنوں' },
  { name: 'Toba Tek Singh', province: 'Punjab', urdu: 'ٹوبہ ٹیک سنگھ' },
  { name: 'Jhang', province: 'Punjab', urdu: 'جھنگ' },
  { name: 'Chiniot', province: 'Punjab', urdu: 'چنیوٹ' },
  { name: 'Muridke', province: 'Punjab', urdu: 'مریدکے' },
  { name: 'Sheikhupura', province: 'Punjab', urdu: 'شیخوپورہ' },
  { name: 'Nankana Sahib', province: 'Punjab', urdu: 'ننکانہ صاحب' },
  { name: 'Shorkot', province: 'Punjab', urdu: 'شورکوٹ' },
  { name: 'Ahmedpur East', province: 'Punjab', urdu: 'احمدپور شرقیہ' },
  { name: 'Hasilpur', province: 'Punjab', urdu: 'حاصل پور' },
  { name: 'Haroonabad', province: 'Punjab', urdu: 'ہارون آباد' },
  { name: 'Bahawalnagar', province: 'Punjab', urdu: 'بہاولنگر' },
  { name: 'Chishtian', province: 'Punjab', urdu: 'چشتیاں' },
  { name: 'Fort Abbas', province: 'Punjab', urdu: 'فورت عباس' },
  { name: 'Chichawatni', province: 'Punjab', urdu: 'چیچہ وطنی' },
  { name: 'Arifwala', province: 'Punjab', urdu: 'عارف والا' },
  { name: 'Depalpur', province: 'Punjab', urdu: 'دیپالپور' },
  { name: 'Renala Khurd', province: 'Punjab', urdu: 'رینالہ خورد' },
  { name: 'Mailsi', province: 'Punjab', urdu: 'میلسی' },
  { name: 'Shujabad', province: 'Punjab', urdu: 'شجاع آباد' },
  { name: 'Jalalpur Pirwala', province: 'Punjab', urdu: 'جلالپور پیروالا' },
  { name: 'Kabirwala', province: 'Punjab', urdu: 'کبیر والا' },
  { name: 'Dunyapur', province: 'Punjab', urdu: 'دُنیا پور' },
  { name: 'Alipur', province: 'Punjab', urdu: 'علی پور' },
  { name: 'Jampur', province: 'Punjab', urdu: 'جام پور' },
  { name: 'Rajanpur', province: 'Punjab', urdu: 'راجن پور' },
  { name: 'Taunsa', province: 'Punjab', urdu: 'تونسہ' },
  { name: 'Kot Addu', province: 'Punjab', urdu: 'کوٹ ادو' },
  { name: 'Muzaffargarh', province: 'Punjab', urdu: 'مظفر گڑھ' },
  { name: 'Layyah', province: 'Punjab', urdu: 'لیہ' },
  { name: 'Bhakkar', province: 'Punjab', urdu: 'بھکر' },
  { name: 'Darya Khan', province: 'Punjab', urdu: 'دریا خان' },
  { name: 'Khushab', province: 'Punjab', urdu: 'خوشاب' },
  { name: 'Mianwali', province: 'Punjab', urdu: 'میانوالی' },
  { name: 'Isa Khel', province: 'Punjab', urdu: 'عیسیٰ خیل' },
  { name: 'Attock', province: 'Punjab', urdu: 'اٹک' },
  { name: 'Hasan Abdal', province: 'Punjab', urdu: 'حسن ابدال' },
  { name: 'Hazro', province: 'Punjab', urdu: 'ہزرو' },
  { name: 'Kamra', province: 'Punjab', urdu: 'کامرا' },
  { name: 'Taxila', province: 'Punjab', urdu: 'ٹیکسلا' },
  { name: 'Chakwal', province: 'Punjab', urdu: 'چکوال' },
  { name: 'Talagang', province: 'Punjab', urdu: 'تلہ گنگ' },
  { name: 'Kallar Syedan', province: 'Punjab', urdu: 'کلر سیداں' },
  { name: 'Murree', province: 'Punjab', urdu: 'مری' },
  { name: 'Gujar Khan', province: 'Punjab', urdu: 'گوجر خان' },
  { name: 'Dina', province: 'Punjab', urdu: 'دینہ' },
  { name: 'Kharian', province: 'Punjab', urdu: 'کھاریاں' },
  { name: 'Sambrial', province: 'Punjab', urdu: 'سمبڑیال' },
  { name: 'Wazirabad', province: 'Punjab', urdu: 'وزیر آباد' },
  { name: 'Gakhar Mandi', province: 'Punjab', urdu: 'گکھڑ منڈی' },
  { name: 'Kamoke', province: 'Punjab', urdu: 'کامونکی' },
  { name: 'Nowshera Virkan', province: 'Punjab', urdu: 'نوشہرہ ورکاں' },
  { name: 'Narowal', province: 'Punjab', urdu: 'نارووال' },
  { name: 'Shakargarh', province: 'Punjab', urdu: 'شکرگڑھ' },
  { name: 'Zafarwal', province: 'Punjab', urdu: 'ظفروال' },
  { name: 'Pasrur', province: 'Punjab', urdu: 'پسرور' },
  { name: 'Daska', province: 'Punjab', urdu: 'ڈسکہ' },
  { name: 'Mandi Bahauddin', province: 'Punjab', urdu: 'منڈی بہاؤالدین' },
  { name: 'Malakwal', province: 'Punjab', urdu: 'ملکوال' },
  { name: 'Phalia', province: 'Punjab', urdu: 'پھالیہ' },
  { name: 'Shahpur', province: 'Punjab', urdu: 'شاہ پور' },
  { name: 'Bhera', province: 'Punjab', urdu: 'بھیرہ' },
  { name: 'Pattoki', province: 'Punjab', urdu: 'پتوکی' },
  { name: 'Chunian', province: 'Punjab', urdu: 'چونیاں' },
  { name: 'Kot Radha Kishan', province: 'Punjab', urdu: 'کوٹ رادھا کشن' },
  { name: 'Ferozewala', province: 'Punjab', urdu: 'فیروز والا' },
  { name: 'Safdarabad', province: 'Punjab', urdu: 'صفدرآباد' },
  { name: 'Bhalwal', province: 'Punjab', urdu: 'بھلوال' },
  { name: 'Karachi', province: 'Sindh', urdu: 'کراچی' },
  { name: 'Hyderabad', province: 'Sindh', urdu: 'حیدرآباد' },
  { name: 'Sukkur', province: 'Sindh', urdu: 'سکھر' },
  { name: 'Larkana', province: 'Sindh', urdu: 'لاڑکانہ' },
  { name: 'Nawabshah', province: 'Sindh', urdu: 'نواب شاہ', aliases: ['Shaheed Benazirabad'] },
  { name: 'Mirpur Khas', province: 'Sindh', urdu: 'میرپور خاص' },
  { name: 'Thatta', province: 'Sindh', urdu: 'ٹھٹہ' },
  { name: 'Badin', province: 'Sindh', urdu: 'بادین' },
  { name: 'Jacobabad', province: 'Sindh', urdu: 'جیکب آباد' },
  { name: 'Khairpur', province: 'Sindh', urdu: 'خیرپور' },
  { name: 'Shikarpur', province: 'Sindh', urdu: 'شکارپور' },
  { name: 'Dadu', province: 'Sindh', urdu: 'دادو' },
  { name: 'Jamshoro', province: 'Sindh', urdu: 'جامشورو' },
  { name: 'Matiari', province: 'Sindh', urdu: 'مٹیاری' },
  { name: 'Tando Adam', province: 'Sindh', urdu: 'ٹنڈو آدم' },
  { name: 'Tando Allahyar', province: 'Sindh', urdu: 'ٹنڈو الله یار' },
  { name: 'Tando Muhammad Khan', province: 'Sindh', urdu: 'ٹنڈو محمد خان' },
  { name: 'Sanghar', province: 'Sindh', urdu: 'سانگھڑ' },
  { name: 'Mirpur Mathelo', province: 'Sindh', urdu: 'میرپور ماتھیلو' },
  { name: 'Ghotki', province: 'Sindh', urdu: 'گھوٹکی' },
  { name: 'Kandhkot', province: 'Sindh', urdu: 'کندھ کوٹ' },
  { name: 'Garhi Khairo', province: 'Sindh', urdu: 'گڑھی خیرو' },
  { name: 'Shahdadkot', province: 'Sindh', urdu: 'شاہدادکوٹ' },
  { name: 'Mehar', province: 'Sindh', urdu: 'مہر' },
  { name: 'Moro', province: 'Sindh', urdu: 'موڑو' },
  { name: 'Naushahro Feroze', province: 'Sindh', urdu: 'نوشہرو فیروز' },
  { name: 'Kamber', province: 'Sindh', urdu: 'کمبر', aliases: ['Qambar'] },
  { name: 'Sehwan', province: 'Sindh', urdu: 'سیہون' },
  { name: 'Kotri', province: 'Sindh', urdu: 'کوٹری' },
  { name: 'Shahdadpur', province: 'Sindh', urdu: 'شہدادپور' },
  { name: 'Umerkot', province: 'Sindh', urdu: 'عمرکوٹ' },
  { name: 'Tharparkar', province: 'Sindh', urdu: 'تھرپارکر' },
  { name: 'Mithi', province: 'Sindh', urdu: 'میتھی' },
  { name: 'Chor', province: 'Sindh', urdu: 'چھوڑ' },
  { name: 'Sujawal', province: 'Sindh', urdu: 'سجاول' },
  { name: 'Hala', province: 'Sindh', urdu: 'حالا' },
  { name: 'Peshawar', province: 'Khyber Pakhtunkhwa', urdu: 'پشاور' },
  { name: 'Abbottabad', province: 'Khyber Pakhtunkhwa', urdu: 'ایبٹ آباد' },
  { name: 'Mardan', province: 'Khyber Pakhtunkhwa', urdu: 'مردان' },
  { name: 'Swat', province: 'Khyber Pakhtunkhwa', urdu: 'سوات', aliases: ['Mingora'] },
  { name: 'Mingora', province: 'Khyber Pakhtunkhwa', urdu: 'مینگورہ' },
  { name: 'Mansehra', province: 'Khyber Pakhtunkhwa', urdu: 'مانسہرہ' },
  { name: 'Kohat', province: 'Khyber Pakhtunkhwa', urdu: 'کوہاٹ' },
  { name: 'Dera Ismail Khan', province: 'Khyber Pakhtunkhwa', urdu: 'ڈیرہ اسماعیل خان' },
  { name: 'Nowshera', province: 'Khyber Pakhtunkhwa', urdu: 'نوشہرہ' },
  { name: 'Charsadda', province: 'Khyber Pakhtunkhwa', urdu: 'چارسدہ' },
  { name: 'Bannu', province: 'Khyber Pakhtunkhwa', urdu: 'بنوں' },
  { name: 'Haripur', province: 'Khyber Pakhtunkhwa', urdu: 'ہری پور' },
  { name: 'Swabi', province: 'Khyber Pakhtunkhwa', urdu: 'صوابی' },
  { name: 'Chitral', province: 'Khyber Pakhtunkhwa', urdu: 'چترال' },
  { name: 'Dir', province: 'Khyber Pakhtunkhwa', urdu: 'دیر' },
  { name: 'Timergara', province: 'Khyber Pakhtunkhwa', urdu: 'تیمرگرہ' },
  { name: 'Batkhela', province: 'Khyber Pakhtunkhwa', urdu: 'بٹ خیلہ' },
  { name: 'Malakand', province: 'Khyber Pakhtunkhwa', urdu: 'ملکاند' },
  { name: 'Buner', province: 'Khyber Pakhtunkhwa', urdu: 'بونیر' },
  { name: 'Shangla', province: 'Khyber Pakhtunkhwa', urdu: 'شانگلہ' },
  { name: 'Karak', province: 'Khyber Pakhtunkhwa', urdu: 'کرک' },
  { name: 'Hangu', province: 'Khyber Pakhtunkhwa', urdu: 'ہنگو' },
  { name: 'Tank', province: 'Khyber Pakhtunkhwa', urdu: 'ٹنک' },
  { name: 'Lakki Marwat', province: 'Khyber Pakhtunkhwa', urdu: 'لکی مروت' },
  { name: 'Dargai', province: 'Khyber Pakhtunkhwa', urdu: 'درگئی' },
  { name: 'Thall', province: 'Khyber Pakhtunkhwa', urdu: 'تحصیل تھل' },
  { name: 'Khalabat Township', province: 'Khyber Pakhtunkhwa', urdu: 'خلہ آباد ٹاؤن' },
  { name: 'Kundian', province: 'Punjab', urdu: 'کندیاں' },
  { name: 'Jamrud', province: 'Khyber Pakhtunkhwa', urdu: 'جام رود' },
  { name: 'Parachinar', province: 'Khyber Pakhtunkhwa', urdu: 'پاراچنار' },
  { name: 'Quetta', province: 'Balochistan', urdu: 'کوئٹہ' },
  { name: 'Khuzdar', province: 'Balochistan', urdu: 'خضدار' },
  { name: 'Hub', province: 'Balochistan', urdu: 'حب' },
  { name: 'Gwadar', province: 'Balochistan', urdu: 'گوادر' },
  { name: 'Turbat', province: 'Balochistan', urdu: 'تربت' },
  { name: 'Chaman', province: 'Balochistan', urdu: 'چمن' },
  { name: 'Zhob', province: 'Balochistan', urdu: 'ژوب' },
  { name: 'Dera Murad Jamali', province: 'Balochistan', urdu: 'ڈیرہ مراد جمالی' },
  { name: 'Sibi', province: 'Balochistan', urdu: 'سبی' },
  { name: 'Loralai', province: 'Balochistan', urdu: 'لورالائی' },
  { name: 'Barkhan', province: 'Balochistan', urdu: 'بارکھان' },
  { name: 'Bela', province: 'Balochistan', urdu: 'بیلہ' },
  { name: 'Uthal', province: 'Balochistan', urdu: 'اوٹھل' },
  { name: 'Lasbela', province: 'Balochistan', urdu: 'لسبیلہ' },
  { name: 'Awaran', province: 'Balochistan', urdu: 'آواران' },
  { name: 'Panjgur', province: 'Balochistan', urdu: 'پنجگور' },
  { name: 'Pasni', province: 'Balochistan', urdu: 'پسنی' },
  { name: 'Ormara', province: 'Balochistan', urdu: 'اورماڑا' },
  { name: 'Dalbandin', province: 'Balochistan', urdu: 'دالبندین' },
  { name: 'Taftan', province: 'Balochistan', urdu: 'تفتان' },
  { name: 'Killa Saifullah', province: 'Balochistan', urdu: 'قلعہ سیف اللہ' },
  { name: 'Killa Abdullah', province: 'Balochistan', urdu: 'قلعہ عبداللہ' },
  { name: 'Mastung', province: 'Balochistan', urdu: 'مستونگ' },
  { name: 'Kalat', province: 'Balochistan', urdu: 'قلات' },
  { name: 'Nushki', province: 'Balochistan', urdu: 'نشکی' },
  { name: 'Dera Allah Yar', province: 'Balochistan', urdu: 'ڈیرہ اللہ یار' },
  { name: 'Nasirabad', province: 'Balochistan', urdu: 'نصیر آباد' },
  { name: 'Gilgit', province: 'Gilgit-Baltistan', urdu: 'گلگت' },
  { name: 'Skardu', province: 'Gilgit-Baltistan', urdu: 'سکردو' },
  { name: 'Hunza', province: 'Gilgit-Baltistan', urdu: 'ہنزہ', aliases: ['Karimabad'] },
  { name: 'Nagar', province: 'Gilgit-Baltistan', urdu: 'نگر' },
  { name: 'Gahkuch', province: 'Gilgit-Baltistan', urdu: 'گاہکوچ' },
  { name: 'Gupis', province: 'Gilgit-Baltistan', urdu: 'گوپس' },
  { name: 'Yasin', province: 'Gilgit-Baltistan', urdu: 'یاسین' },
  { name: 'Chilas', province: 'Gilgit-Baltistan', urdu: 'چلاس' },
  { name: 'Astore', province: 'Gilgit-Baltistan', urdu: 'استور' },
  { name: 'Khaplu', province: 'Gilgit-Baltistan', urdu: 'خپل' },
  { name: 'Shigar', province: 'Gilgit-Baltistan', urdu: 'شگر' },
  { name: 'Ghizer', province: 'Gilgit-Baltistan', urdu: 'غذر' },
  { name: 'Muzaffarabad', province: 'Azad Jammu & Kashmir', urdu: 'مظفر آباد' },
  { name: 'Mirpur AJK', province: 'Azad Jammu & Kashmir', urdu: 'میرپور', aliases: ['Mirpur'] },
  { name: 'Kotli', province: 'Azad Jammu & Kashmir', urdu: 'کوٹلی' },
  { name: 'Rawalakot', province: 'Azad Jammu & Kashmir', urdu: 'راولا کوٹ' },
  { name: 'Bhimber', province: 'Azad Jammu & Kashmir', urdu: 'بھمبر' },
  { name: 'Bagh', province: 'Azad Jammu & Kashmir', urdu: 'باغ' },
  { name: 'Haveli', province: 'Azad Jammu & Kashmir', urdu: 'حویلی', aliases: ['Forward Kahuta'] },
  { name: 'Neelum', province: 'Azad Jammu & Kashmir', urdu: 'نیلم' },
  { name: 'Athmuqam', province: 'Azad Jammu & Kashmir', urdu: 'اتھمقام' },
  { name: 'Palandri', province: 'Azad Jammu & Kashmir', urdu: 'پلانڈری' },
  { name: 'Hattian Bala', province: 'Azad Jammu & Kashmir', urdu: 'ہٹیاں بالا' },
]

export const popularPakistanCities = [
  'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala',
]

interface CompactLocations { p: string[]; d: string[]; t: string[]; r: [string, number, number, number, string?][] }

type IndexedCity = PakistanCity & { _name: string; _fields: string }

const indexCity = (city: PakistanCity): IndexedCity => ({
  ...city,
  _name: city.name.trim().toLocaleLowerCase(),
  _fields: [city.name, city.urdu ?? '', city.province, city.district ?? '', city.type ?? '', ...(city.aliases ?? [])].join(' ').toLocaleLowerCase(),
})

/** Expands the compact lookup-table file (see scripts/compactLocations.mjs). Also accepts the old verbose array. */
export function expandLocations(data: CompactLocations | PakistanCity[]): PakistanCity[] {
  if (Array.isArray(data)) return data
  return data.r.map(([name, p, d, t, aliases]) => ({
    name, province: data.p[p], district: data.d[d] || undefined, type: data.t[t] || undefined,
    aliases: aliases ? aliases.split('|') : undefined,
  }))
}

let baseIndex: IndexedCity[] = pakistanCities.map(indexCity)
let locationLoadPromise: Promise<void> | null = null

export function loadPakistanLocations(): Promise<void> {
  if (locationLoadPromise) return locationLoadPromise
  locationLoadPromise = Promise.all([
    fetch('/pakistan-locations.min.json').then((response) => {
      if (!response.ok) throw new Error('Pakistan GeoNames locations could not be loaded')
      return response.json() as Promise<CompactLocations>
    }),
    fetch('/pakistan-transport-locations.json').then((response) => {
      if (!response.ok) throw new Error('Pakistan transport locations could not be loaded')
      return response.json() as Promise<PakistanCity[]>
    }),
  ]).then(([geographic, transport]) => {
    const seen = new Set<string>()
    // curated list first so Urdu names / aliases win over raw GeoNames rows
    baseIndex = [...pakistanCities, ...transport, ...expandLocations(geographic)].filter((city) => {
      const key = city.name.trim().toLocaleLowerCase()
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    }).map(indexCity)
  }).catch((error) => {
    console.warn(error)
  })
  return locationLoadPromise
}

export function searchPakistanCities(query: string, limit = 12): PakistanCity[] {
  const raw = query.trim()
  const term = raw.toLocaleLowerCase()
  if (!term) {
    return pakistanCities.filter((city) => popularPakistanCities.includes(city.name)).slice(0, limit)
  }
  const exact: PakistanCity[] = []
  const starts: PakistanCity[] = []
  const includes: PakistanCity[] = []

  for (const city of baseIndex) {
    if (city._name === term) exact.push(city)
    else if (starts.length < limit && (city._name.startsWith(term) || city.urdu?.startsWith(raw))) starts.push(city)
    else if (includes.length < limit && city._fields.includes(term)) includes.push(city)
  }

  // baseIndex is already unique by name, so no O(n²) de-duplication needed
  return [...exact, ...starts, ...includes].slice(0, limit).map(({ name, province, urdu, aliases, district, type }) => ({ name, province, urdu, aliases, district, type }))
}
