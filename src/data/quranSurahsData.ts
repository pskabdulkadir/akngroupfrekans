export interface QuranSurahItem {
  id: string;
  number: number;
  name: string;
  arabicName: string;
  revelationType: 'Mekki' | 'Medeni';
  verseCount: number;
  frequencyHz: number;
  healingCategory: string;
  mealSummary: string;
  benefits: string;
  colorHex: string;
}

export const QURAN_THERAPY_DURATION_MINUTES = [1, 3, 5, 10, 20, 30] as const;

type RawSurahTuple = [
  number, // number
  string, // name
  string, // arabicName
  'Mekki' | 'Medeni', // revelationType
  number, // verseCount
  number, // frequencyHz
  string, // healingCategory
  string, // mealSummary
  string  // benefits
];

const CATEGORY_COLORS: Record<string, string> = {
  'Şifa & Rahmet': '#10b981',
  'Koruma & Arınma': '#8b5cf6',
  'Sekinet & Huzur': '#06b6d4',
  'Rızık & Bereket': '#f59e0b',
  'Basiret & Nûr': '#38bdf8',
  'Tevhid & Güç': '#ec4899',
};

const RAW_SURAHS: RawSurahTuple[] = [
  [1, 'Fâtiha Suresi', 'سورة الفاتحة', 'Mekki', 7, 528, 'Şifa & Rahmet', 'Hamd, rahmet ve yalnızca Allah’tan yardım ve doğru yol (Sırat-ı Müstakim) niyazını içeren Kur’an’ın anahtarıdır.', 'Bütün bedeni ve ruhu kapsayan külli şifa rezonansı başlatır, 7 letaif kapısını açar.'],
  [2, 'Bakara Suresi', 'سورة البقرة', 'Medeni', 286, 963, 'Koruma & Arınma', 'İman esasları, Âyetel Kürsî, Âmenerrasûlü, ibadet ve toplumsal hükümlerle müminlere hidayet rehberi sunar.', 'Mekan ve auradaki yoğun negatif enerjileri tamamen arındırır, güçlü manevi kalkan kurar.'],
  [3, 'Âl-i İmrân Suresi', 'سورة آل عمران', 'Medeni', 200, 639, 'Sekinet & Huzur', 'Tevhid, sabır, sebat ve Allah sevgisinde birleşmeyi öğütleyen rahmet ve hikmet suresidir.', 'Kalp çakrasını genişletir, zihinsel kararlılık ve içsel sükunet verir.'],
  [4, 'Nisâ Suresi', 'سورة النساء', 'Medeni', 176, 639, 'Sekinet & Huzur', 'Aile hukuku, adalet, merhamet, yetim hakları ve toplumsal denge ilkelerini bildirir.', 'Aile ve ilişkilerdeki duygusal gerginlikleri çözer, kalbi yumuşatır.'],
  [5, 'Mâide Suresi', 'سورة المائدة', 'Medeni', 120, 528, 'Rızık & Bereket', 'Ahde vefa, helal rızık, doğruluk ve ilahi nimetlere şükür bilincini işler.', 'Bedenin beslenme ve yaşam enerjisi dengesini düzenler, bereket frekansı yayar.'],
  [6, 'En’âm Suresi', 'سورة الأنعام', 'Mekki', 165, 852, 'Basiret & Nûr', 'Kâinattaki ilahi kudret delillerini, yaratılıştaki nizamı ve saf tevhidi anlatır.', 'Zihinsel dağınıklığı toplar, sezgisel basireti ve nurlu idraki güçlendirir.'],
  [7, 'A’râf Suresi', 'سورة الأعراف', 'Mekki', 206, 741, 'Koruma & Arınma', 'Peygamber kıssaları, şeytanın vesveselerinden korunma ve ilahi isimlerle dua etmeyi öğretir.', 'Evham, kuruntu ve psişik baskıları temizleyerek aurayı berraklaştırır.'],
  [8, 'Enfâl Suresi', 'سورة الأنفال', 'Medeni', 75, 396, 'Tevhid & Güç', 'Manevi dayanışma, korkusuzluk, tevekkül ve ilahi yardımın sırrını açıklar.', 'Korku ve çekingenlik enerjisini çözer, köklenme ve cesaret kazandırır.'],
  [9, 'Tevbe Suresi', 'سورة التوبة', 'Medeni', 129, 417, 'Koruma & Arınma', 'Samimi tövbe, arınma ve yalnızca Allah’a dayanıp güvenmenin (Hasbünallah) gücünü bildirir.', 'Geçmiş yükleri ve duygusal tortuları arındırır, içsel özgürlük verir.'],
  [10, 'Yûnus Suresi', 'سورة يونس', 'Mekki', 109, 528, 'Şifa & Rahmet', 'Kur’an’ın gönüllerdeki dertlere şifa, hidayet ve rahmet oluşunu müjdeler.', 'Hücresel ve kalbi şifayı uyarır, üzüntü ve daralmayı ferahlığa çevirir.'],
  [11, 'Hûd Suresi', 'سورة هود', 'Mekki', 123, 432, 'Sekinet & Huzur', 'Zorluklar karşısında istikamet üzere durmayı, sabrı ve ilahi adalete güvenmeyi anlatır.', 'Sinir sistemini dengeler, derin içsel sebat ve huzur akordu sağlar.'],
  [12, 'Yûsuf Suresi', 'سورة يوسف', 'Mekki', 111, 639, 'Sekinet & Huzur', 'İffet, sabır, rüya ilmi ve hüznün ardından gelen büyük ferahlığı Hz. Yûsuf kıssasıyla anlatır.', 'Kalp kırıklıklarını ve derin hüznü şifalandırır, umut ve sekinet verir.'],
  [13, 'Ra’d Suresi', 'سورة الرعد', 'Medeni', 43, 432, 'Sekinet & Huzur', '“Kalpler ancak Allah’ı anmakla huzur bulur” ayetiyle zikrin manevi tesirini bildirir.', 'Kalp ritmi koheransını ve ruhsal dinginliği yüksek düzeyde dengeler.'],
  [14, 'İbrâhîm Suresi', 'سورة إبراهيم', 'Mekki', 52, 528, 'Rızık & Bereket', 'Şükrün nimeti artırması, karanlıklardan nura çıkış ve samimi dua örneklerini sunar.', 'Şükür bilinciyle biyo-enerji kapasitesini ve bereket frekansını yükseltir.'],
  [15, 'Hicr Suresi', 'سورة الحجر', 'Mekki', 99, 741, 'Koruma & Arınma', 'Kur’an’ın ilahi koruma altında oluşunu, göklerin nizamını ve kalp daralmasına karşı tesbihi anlatır.', 'Gögüs sıkışması ve enerji daralmasını açar, koruyucu kalkanı tazeler.'],
  [16, 'Nahl Suresi', 'سورة النحل', 'Mekki', 128, 528, 'Şifa & Rahmet', 'Doğadaki nimetler, balın şifa özelliği, hikmetli öğüt ve güzel yaşayış esaslarını bildirir.', 'Bedensel canlılığı ve bağışıklık dengesini destekleyen şifa dalgaları yayar.'],
  [17, 'İsrâ Suresi', 'سورة الإسراء', 'Mekki', 111, 852, 'Şifa & Rahmet', '“Kur’an müminler için şifa ve rahmettir” hakikati, gece ibadeti ve yüksek ahlak ilkelerini anlatır.', 'Ruhsal yükselişi ve yüksek frekanslı hücresel onarımı hızlandırır.'],
  [18, 'Kehf Suresi', 'سورة الكهف', 'Mekki', 110, 963, 'Basiret & Nûr', 'İman gençliği, Hızır ilmi (ledün) ve fitnelerden korunma nurlarını barındırır.', 'Haftalık ve anlık güçlü manevi koruma sağlar, basiret ve sezgisel ilmi açar.'],
  [19, 'Meryem Suresi', 'سورة مريم', 'Mekki', 98, 639, 'Şifa & Rahmet', 'Hz. Meryem ve Hz. Zekeriyya’nın duaları eşliğinde ilahi merhamet ve mucizevi şifayı anlatır.', 'Duygusal kalp şifası, merhamet ve rahmet titreşimlerini güçlendirir.'],
  [20, 'Tâhâ Suresi', 'سورة طه', 'Mekki', 135, 528, 'Sekinet & Huzur', 'Hz. Musa’nın “Rabbim göğsümü genişlet, işimi kolaylaştır” duasıyla ilahi huzuru öğretir.', 'İçsel ferahlık, konuşma ve ifade rahatlığı, kaygı çözülümü sağlar.'],
  [21, 'Enbiyâ Suresi', 'سورة الأنبياء', 'Mekki', 112, 417, 'Şifa & Rahmet', 'Hz. Eyyûb’ün şifa duası ve Hz. Yûnus’un darlıktan kurtuluş tesbihini içerir.', 'Kronik yorgunluk, çaresizlik hissi ve bedensel blokajları çözer.'],
  [22, 'Hac Suresi', 'سورة الحج', 'Medeni', 78, 396, 'Tevhid & Güç', 'Kalplerin takvası, kıyamet bilinci ve Allah yolunda sebat ile güçlenmeyi anlatır.', 'Beden ve ruh köklenmesini sağlamlaştırır, kalbi dünyevi yüklerden arındırır.'],
  [23, 'Mü’minûn Suresi', 'سورة المؤمنون', 'Mekki', 118, 741, 'Koruma & Arınma', 'Huşu ile namaz, boş işlerden yüz çevirme ve insanın yaratılış aşamalarını bildirir.', 'Zihinsel odaklanmayı keskinleştirir, negatif telkin ve vesveseleri giderir.'],
  [24, 'Nûr Suresi', 'سورة النور', 'Medeni', 64, 963, 'Basiret & Nûr', '“Allah göklerin ve yerin nurudur” ayetiyle manevi aydınlanmayı ve iffet ahlakını anlatır.', 'Aura alanını parlak beyaz ve altın ışıkla yıkar, yıldız seviyesini yükseltir.'],
  [25, 'Furkân Suresi', 'سورة الفرقان', 'Mekki', 77, 741, 'Basiret & Nûr', 'Hak ile batılı ayıran hikmeti ve Rahmân’ın has kullarının vasıflarını beyan eder.', 'Zihin bulanıklığını giderir, doğru karar verme ve farkındalık gücünü açar.'],
  [26, 'Şuarâ Suresi', 'سورة الشعراء', 'Mekki', 227, 528, 'Şifa & Rahmet', '“Hastalandığım zaman bana O şifa verir” niyazıyla mutlak Şâfî’ye teslimiyeti öğretir.', 'Biyolojik ve ruhsal şifa kabulünü artırır, bedendeki enerji akışını açar.'],
  [27, 'Neml Suresi', 'سورة النمل', 'Mekki', 93, 852, 'Basiret & Nûr', 'Hz. Süleyman’ın ilim, şükür ve doğadaki varlıklarla uyum içindeki hikmetini anlatır.', 'Zekâ, algı berraklığı ve şükür kaynaklı yüksek yaşam enerjisi verir.'],
  [28, 'Kasas Suresi', 'سورة القصص', 'Mekki', 88, 432, 'Rızık & Bereket', 'Hz. Musa’nın hayatından kesitlerle ilahi himaye ve “Rabbim bana indirdiğin hayra muhtacım” duasını öğretir.', 'Güven duygusunu pekiştirir, hayırlı kapıların ve rızık kanallarının açılmasına vesile olur.'],
  [29, 'Ankebût Suresi', 'سورة العنكبوت', 'Mekki', 69, 417, 'Tevhid & Güç', 'İmtihanlar karşısında sabrı, zikrin kötülüklerden koruyuşunu ve manevi direnci anlatır.', 'Zayıf enerji bağlarını keser, zihinsel ve ruhsal dayanıklılığı güçlendirir.'],
  [30, 'Rûm Suresi', 'سورة الروم', 'Mekki', 60, 432, 'Sekinet & Huzur', 'İnsan fıtratının tevhid üzere yaratılışını, eşler arası sevgi ve merhameti bildirir.', 'Fıtrata dönüş, doğal biyo-ritim dengesi ve kalbi sükunet kazandırır.'],
  [31, 'Lokmân Suresi', 'سورة لقمان', 'Mekki', 34, 639, 'Basiret & Nûr', 'Hz. Lokmân’ın oğluna hikmetli öğütleri: şükür, edep, ölçülülük ve anne-babaya hürmeti öğretir.', 'Bilgelik, içsel olgunluk ve dengeli aile iletişimi frekansı yayar.'],
  [32, 'Secde Suresi', 'سورة السجدة', 'Mekki', 30, 852, 'Basiret & Nûr', 'Vahyin azameti, gece teheccüdü ve müminlerin manevi derecelerini açıklar.', 'Taç ve üçüncü göz merkezlerini aydınlatır, gece yenilenmesini destekler.'],
  [33, 'Ahzâb Suresi', 'سورة الأحزاب', 'Medeni', 73, 639, 'Koruma & Arınma', 'Peygamber sevgisi, salavât emri, zikir ve ilahi emanet bilincini işler.', 'Kalbi salavât nuruyla doldurur, dışsal stres ve baskılara karşı zırh oluşturur.'],
  [34, 'Sebe’ Suresi', 'سورة سبأ', 'Mekki', 54, 528, 'Rızık & Bereket', 'Şükür ehlinin bereketi ve ilahi kudretin göklerdeki ve yerdeki tecellisini anlatır.', 'Şükür titreşimini yükselterek bolluk ve denge halini destekler.'],
  [35, 'Fâtır Suresi', 'سورة فاطر', 'Mekki', 45, 528, 'Şifa & Rahmet', 'Allah’ın rahmet kapılarını açtı mı kimsenin kapatamayacağını ve yaratma sanatını bildirir.', 'Umutsuzluk blokajını çözer, yenilenme ve manevi rahmet enerjisi verir.'],
  [36, 'Yâsîn Suresi', 'سورة يس', 'Mekki', 83, 528, 'Şifa & Rahmet', 'Kur’an’ın kalbi olarak bilinen; diriliş, rahmet, bereket ve selamet müjdelerini taşır.', 'Kalp merkezini ve tüm bedeni yüksek şifa nuruyla sarar, darlıkları giderir.'],
  [37, 'Sâffât Suresi', 'سورة الصافات', 'Mekki', 182, 741, 'Koruma & Arınma', 'Meleklerin saf saf zikri, göklerin korunması ve peygamberlerin imtihan zaferlerini anlatır.', 'Negatif varlık etkilerine ve paranormal parazitlere karşı yüksek arındırma sağlar.'],
  [38, 'Sâd Suresi', 'سورة ص', 'Mekki', 88, 417, 'Şifa & Rahmet', 'Hz. Dâvûd’un tesbihi ve Hz. Eyyûb’ün soğuk su ile şifa buluşunu beyan eder.', 'Fiziksel ağrı ve duygusal yorgunluğu hafifletir, şifa direncini yükseltir.'],
  [39, 'Zümer Suresi', 'سورة الزمر', 'Mekki', 75, 639, 'Şifa & Rahmet', '“Allah’ın rahmetinden ümit kesmeyin” müjdesiyle samimi ihlas ve gönül bağını öğretir.', 'Suçluluk ve umutsuzluk enerjisini temizler, kalbi umut ve sevgiyle doldurur.'],
  [40, 'Mü’min (Gâfir) Suresi', 'سورة غافر', 'Mekki', 85, 432, 'Sekinet & Huzur', '“Bana dua edin, icabet edeyim” vaadi ve mağfiret kapılarının açıklığını bildirir.', 'Dua bilinciyle zihni sakinleştirir, derin güven ve teslimiyet hali oluşturur.'],
  [41, 'Fussilet Suresi', 'سورة فصلت', 'Mekki', 54, 528, 'Şifa & Rahmet', 'Kur’an’ın iman edenler için şifa ve hidayet oluşunu, sabırla iyiliğin gücüyle kötülüğü savmayı anlatır.', 'Duygusal gerilimi yumuşatır, hücresel şifa ve ruhsal denge sağlar.'],
  [42, 'Şûrâ Suresi', 'سورة الشورى', 'Mekki', 53, 639, 'Sekinet & Huzur', 'İstişare, bağışlayıcılık, rızık takdiri ve ilahi vahyin nur oluşunu anlatır.', 'Ortak akıl, uyum ve duygusal denge titreşimlerini güçlendirir.'],
  [43, 'Zuhruf Suresi', 'سورة الزخرف', 'Mekki', 89, 852, 'Basiret & Nûr', 'Dünya süslerinin geçiciliği, hakikat sevgisi ve peygamberlik hikmetini işler.', 'Maddi kaygı ve bağımlılıklardan zihni özgürleştirir, manevi odak kazandırır.'],
  [44, 'Duhân Suresi', 'سورة الدخان', 'Mekki', 59, 741, 'Koruma & Arınma', 'Mübarek Kadir Gecesi’nin rahmeti, hikmetli emirler ve müminlerin korunmasını anlatır.', 'Gece ve mekan enerjisini temizler, derin ruhani koruma sağlar.'],
  [45, 'Câsiye Suresi', 'سورة الجاثية', 'Mekki', 37, 432, 'Basiret & Nûr', 'Kâinattaki ilahi ayetler üzerinde derin tefekkür etmeyi ve nefsi hevâdan korumayı öğretir.', 'Zihinsel berraklık, tefekkür derinliği ve nefis terbiyesi rezonansı verir.'],
  [46, 'Ahkâf Suresi', 'سورة الأحقاف', 'Mekki', 35, 396, 'Sekinet & Huzur', 'Anne-babaya iyilik, cinlerin Kur’an dinleyip iman edişi ve sabırla sebat etmeyi anlatır.', 'Kök ve aile bağlarını şifalandırır, görünmeyen alan etkilerini dengeler.'],
  [47, 'Muhammed Suresi', 'سورة محمد', 'Medeni', 38, 639, 'Tevhid & Güç', 'İman edip salih amel işleyenlerin halinin düzeltilmesi ve kalplerin nurlandırılmasını bildirir.', 'Kalp tıkanıklıklarını açar, doğru eylem ve irade enerjisi verir.'],
  [48, 'Fetih Suresi', 'سورة الفتح', 'Medeni', 29, 528, 'Tevhid & Güç', 'Apaçık fetih, kalplere sekinet indirilmesi ve ilahi zafer müjdesini içerir.', 'Tıkanmış yolları, nasip ve gönül kapılarını açan yüksek fetih ve sekinet taşır.'],
  [49, 'Hucurât Suresi', 'سورة الحجرات', 'Medeni', 18, 639, 'Sekinet & Huzur', 'Gıybet, suizan ve alaydan uzak durmayı öğütleyen yüksek manevi edep ve kardeşlik suresidir.', 'Kalpteki kırgınlık ve yargı enerjisini temizler, sosyal uyumu iyileştirir.'],
  [50, 'Kâf Suresi', 'سورة ق', 'Mekki', 45, 852, 'Basiret & Nûr', '“Biz insana şah damarından daha yakınız” hakikatiyle ilahi murakabeyi hatırlatır.', 'Derin farkındalık, özgüven ve içsel teslimiyet titreşimi uyandırır.'],
  [51, 'Zâriyât Suresi', 'سورة الذاريات', 'Mekki', 60, 528, 'Rızık & Bereket', '“Ben cinleri ve insanları ancak bana kulluk etsinler diye yarattım” ve Rızık Veren’in (Rezzâk) gücü anlatılır.', 'Yaşam amacını netleştirir, rızık ve canlılık akışını güçlendirir.'],
  [52, 'Tûr Suresi', 'سورة الطور', 'Mekki', 49, 432, 'Sekinet & Huzur', 'Tûr dağı, Beyt-i Ma’mûr ve sabreden müminlerin ilahi gözetim altında oluşunu müjdeler.', 'Zor dönemlerde manevi dayanak, koruma ve sükunet hissi verir.'],
  [53, 'Necm Suresi', 'سورة النجم', 'Mekki', 62, 963, 'Basiret & Nûr', 'Miraç mucizesi, kalbin gördüğünü yalanlamaması ve insanın ancak emeğinin karşılığını alacağı bildirilir.', 'Yıldız seviyesini yükseltir, taç çakra ve sezgisel idraki parlatır.'],
  [54, 'Kamer Suresi', 'سورة القمر', 'Mekki', 55, 741, 'Koruma & Arınma', 'Kur’an’ın öğüt alınması için kolaylaştırıldığı ve zorluklarda ilahi yardımın geldiği anlatılır.', 'Zihinsel öğrenme ve hafıza berraklığını artırır, engel enerjisini dağıtır.'],
  [55, 'Rahmân Suresi', 'سورة الرحمن', 'Medeni', 78, 528, 'Şifa & Rahmet', '“Rabbinizin hangi nimetlerini yalanlayabilirsiniz?” nakaratıyla ilahi merhamet ve kâinat ahengini anlatır.', 'Kur’an’ın gelini olarak bilinen bu sure tüm aurayı sevgi, şifa ve dengeyle sarar.'],
  [56, 'Vâkıa Suresi', 'سورة الواقعة', 'Mekki', 96, 528, 'Rızık & Bereket', 'Ahiret dereceleri, kâinattaki su, ateş ve tohum nimetleriyle mutlak rızık sahibini hatırlatır.', 'Fakirlik korkusunu ve kıtlık bilincini temizler, rızık ve bereket akışını destekler.'],
  [57, 'Hadîd Suresi', 'سورة الحديد', 'Medeni', 29, 396, 'Tevhid & Güç', 'Göklerin ve yerin mülkü, Zâhir ve Bâtın isimleri ile kalplerin huşuyla yumuşamasını anlatır.', 'Zihinsel ve fiziksel direnci artırır, auraya demir gibi sağlam bir koruma verir.'],
  [58, 'Mücâdele Suresi', 'سورة المجادلة', 'Medeni', 22, 639, 'Sekinet & Huzur', 'Allah’ın her gizli yakarışı işitmesi ve ilim ehlinin derecelerinin yükseltilmesini anlatır.', 'Haksızlık ve baskı hissini çözer, zihinsel netlik ve özgüven kazandırır.'],
  [59, 'Haşr Suresi', 'سورة الحشر', 'Medeni', 24, 963, 'Tevhid & Güç', 'Son ayetlerinde (Hüvallâhüllezî) Allah’ın en güzel isimlerini ve Kur’an’ın azametini beyan eder.', 'Tüm Esma nurlarını bedene ve alana mühürler, yıldız seviyesini zirveye taşır.'],
  [60, 'Mümtehine Suresi', 'سورة الممتحنة', 'Medeni', 13, 639, 'Sekinet & Huzur', 'Hz. İbrâhîm’in tevekkül duası, adaletli sevgi ve gönül bağlarında ölçülülüğü öğretir.', 'İlişkilerdeki dengesiz duygusal bağları şifalandırır, adalet ve huzur getirir.'],
  [61, 'Saff Suresi', 'سورة الصف', 'Medeni', 14, 396, 'Tevhid & Güç', 'Söz ile eylemin birliği ve hak yolunda sarsılmaz bir düzen içinde kenetlenmeyi anlatır.', 'Dağınık enerjiyi hizalar, kararlılık ve irade gücü verir.'],
  [62, 'Cum’a Suresi', 'سورة الجمعة', 'Medeni', 11, 528, 'Rızık & Bereket', 'Arınma, hikmet eğitimi, Cuma namazı ve Allah’ın fazlından helal rızık aramayı bildirir.', 'Toplumsal ve manevi arınma sağlar, haftalık enerji yenilenmesini güçlendirir.'],
  [63, 'Münâfikûn Suresi', 'سورة المنافقون', 'Medeni', 11, 741, 'Koruma & Arınma', 'Kalbi nifak ve ikiyüzlülükten koruyup mal ve evlat meşguliyeti içinde zikri unutmamayı öğütler.', 'Samimiyet ve içsel bütünlük kazandırır, enerjetik maskeleri ve blokajları çözer.'],
  [64, 'Tegâbün Suresi', 'سورة التغابن', 'Medeni', 18, 417, 'Sekinet & Huzur', 'Her şeyin ilahi izinle gerçekleştiğini bilerek kalbe hidayet ve tevekkül yerleştirir.', 'Kayıp ve endişe korkusunu giderir, kalbe derin teslimiyet getirir.'],
  [65, 'Talâk Suresi', 'سورة الطلاق', 'Medeni', 12, 528, 'Rızık & Bereket', '“Kim Allah’a karşı gelmekten sakınırsa ona bir çıkış yolu açar ve ummadığı yerden rızıklandırır.”', 'Çıkmazdaki durumlar için ferah çıkış yolu ve güçlü tevekkül titreşimi yayar.'],
  [66, 'Tahrîm Suresi', 'سورة التحريم', 'Medeni', 12, 741, 'Koruma & Arınma', 'Nasûh tövbesi, aile içi sorumluluk ve “Rabbim nurumuzu tamamla” duasını içerir.', 'Aura ve letaif nurlarını tamamlar, geçmiş pişmanlıkları temizler.'],
  [67, 'Mülk (Tebâreke) Suresi', 'سورة الملك', 'Mekki', 30, 963, 'Koruma & Arınma', 'Kâinatın kusursuz yaratılışını anlatır; okuyanı kabir ve gece karanlıklarından koruyan kalkan suresidir.', 'Gece boyu tam aurik koruma sağlar, korku ve karabasan etkilerini sıfırlar.'],
  [68, 'Kalem Suresi', 'سورة القلم', 'Mekki', 52, 741, 'Koruma & Arınma', 'Güzel ahlakı över; son ayetlerindeki nazar ayeti (Ve in yekâd) ile nazar ve hasetten korur.', 'Nazar, göz değmesi ve kıskançlık kaynaklı enerji sızıntılarını tamamen temizler.'],
  [69, 'Hâkka Suresi', 'سورة الحاقة', 'Mekki', 52, 417, 'Tevhid & Güç', 'Gerçekleşecek olan kıyamet hakikati ve Kur’an’ın alemlerin Rabbinden indirilişini anlatır.', 'Gaflet perdesini kaldırır, ruhsal farkındalığı keskinleştirir.'],
  [70, 'Meâric Suresi', 'سورة المعارج', 'Mekki', 44, 852, 'Basiret & Nûr', 'Yükseliş dereceleri, güzel sabır ve namazda devamlı olanların manevi olgunluğunu anlatır.', 'Enerji ve yıldız yükseltme sürecini destekler, sabırsızlık stresini yatıştırır.'],
  [71, 'Nûh Suresi', 'سورة نوح', 'Mekki', 28, 528, 'Rızık & Bereket', 'İstiğfarın gökten rahmet, rızık ve güç yağdıran kapıları nasıl açtığını Hz. Nuh kıssasıyla anlatır.', 'İstiğfar bilinciyle hem ruhsal arınma hem de bereket akışı sağlar.'],
  [72, 'Cin Suresi', 'سورة الجن', 'Mekki', 28, 741, 'Koruma & Arınma', 'Görünmeyen alemlerin (cinlerin) Kur’an karşısındaki hayranlığını ve mescidlerin yalnız Allah’a ait olduğunu bildirir.', 'Paranormal varlık etkilerini ve alan parazitlerini bedenden ve mekândan uzaklaştırır.'],
  [73, 'Müzzemmil Suresi', 'سورة المزمل', 'Mekki', 20, 432, 'Sekinet & Huzur', 'Gece ibadeti, Kur’an’ı ağır ağır (tertil üzere) okuma ve kalbi tevekküle hazırlamayı öğretir.', 'Ağır ruhsal sorumluluk altında sinir sistemini dinginleştirir, içsel güç verir.'],
  [74, 'Müddessir Suresi', 'سورة المدثر', 'Mekki', 56, 741, 'Koruma & Arınma', 'Kalkıp uyarmayı, elbiseyi ve kalbi temiz tutmayı, maddi-manevi kirden uzak durmayı emreder.', 'Atalet ve yorgunluk perdesini kaldırır, aurayı ve zihni tertemiz yapar.'],
  [75, 'Kıyâmet Suresi', 'سورة القيامة', 'Mekki', 40, 417, 'Basiret & Nûr', 'İnsanın kendini hesaba çekmesi (nefs-i levvâme) ve dirilişin kudretini hatırlatır.', 'Vicdani berraklık ve öz farkındalık geliştirir.'],
  [76, 'İnsân (Dehr) Suresi', 'سورة الإنسان', 'Medeni', 31, 639, 'Sekinet & Huzur', 'İnsanın yaratılışı, karşılık beklemeden infak etmenin güzelliği ve cennet sekinetini tasvir eder.', 'Kalpteki cömertlik ve şefkat enerjisini artırır, içsel dinginlik verir.'],
  [77, 'Mürselât Suresi', 'سورة المرسلات', 'Mekki', 50, 396, 'Tevhid & Güç', 'Hak ile batılı ayıran ayetler ve Allah’ın yaratma ile koruma kudretini anlatır.', 'Alan sınırlarını sağlamlaştırır, negatif etkileri keser.'],
  [78, 'Nebe’ Suresi', 'سورة النبأ', 'Mekki', 40, 432, 'Basiret & Nûr', 'Büyük diriliş haberi ve doğadaki gece, gündüz, uyku ve rızık nimetlerini hatırlatır.', 'Uyku kalitesi ve biyolojik döngü dengesini hatırlatır, zihni tazeler.'],
  [79, 'Nâziât Suresi', 'سورة النازعات', 'Mekki', 46, 417, 'Koruma & Arınma', 'Nefsin hevâdan alıkonulması ve ilahi kudretin azameti karşısında huşu bilincini anlatır.', 'Bedendeki sıkışmış korku ve stres enerjisini çözer.'],
  [80, 'Abese Suresi', 'سورة عبس', 'Mekki', 42, 639, 'Basiret & Nûr', 'Gönül kırmama, her insana eşit değer verme ve gıdamızdaki ilahi ikramlara bakışı öğretir.', 'Sosyal empati ve kalp hassasiyetini inceltir.'],
  [81, 'Tekvîr Suresi', 'سورة التكوير', 'Mekki', 29, 852, 'Basiret & Nûr', 'Kıyamet sahneleri ve Kur’an’ın akıl sahipleri için dosdoğru bir öğüt olduğunu beyan eder.', 'Zihin karışıklığını giderir, ruhsal uyanıklığı artırır.'],
  [82, 'İnfitâr Suresi', 'سورة الانفطار', 'Mekki', 19, 528, 'Şifa & Rahmet', 'İnsanı en güzel sûrette yaratıp dengeleyen Kerîm Rabbini hatırlatır ve iyilerin naîm halini bildirir.', 'Beden ve ruh orantısını, hücresel armoniyi hatırlatıp dengeler.'],
  [83, 'Mutaffifîn Suresi', 'سورة المطففين', 'Mekki', 36, 432, 'Sekinet & Huzur', 'Ölçü ve tartıda adalet ile kalplerdeki pasın (rân) iyilikle temizlenmesini anlatır.', 'Kalp pasını ve vicdani ağırlıkları arındırır.'],
  [84, 'İnşikâk Suresi', 'سورة الانشقاق', 'Mekki', 25, 417, 'Tevhid & Güç', 'İnsanın Rabbine doğru çaba sarf ederek bir halden diğerine geçeceğini bildirir.', 'Dönüşüm süreçlerindeki dirençleri çözer, kolay akış sağlar.'],
  [85, 'Burûc Suresi', 'سورة البروج', 'Mekki', 22, 963, 'Koruma & Arınma', 'Burçlarla süslü gökyüzünü, Levh-i Mahfûz’u ve inananların sabırla korunmasını anlatır.', 'Yıldız enerjisini ve koruyucu kozmik kalkanı güçlendirir.'],
  [86, 'Târık Suresi', 'سورة الطارق', 'Mekki', 17, 741, 'Koruma & Arınma', 'Her nefsin üzerinde mutlaka bir koruyucu gözetici bulunduğu gerçeğini bildirir.', 'İlahi gözetim ve manevi güvenlik bilincini auraya yerleştirir.'],
  [87, 'A’lâ Suresi', 'سورة الأعلى', 'Mekki', 19, 852, 'Basiret & Nûr', 'En yüce Rabbin ismini tesbih, arınma ve kolay olan yola (yüsr) iletilişi anlatır.', 'Biyolojik ve ruhsal frekansı yukarı taşır, kolaylık ve aydınlık verir.'],
  [88, 'Gâşiye Suresi', 'سورة الغاشية', 'Mekki', 26, 432, 'Sekinet & Huzur', 'Yüzleri nurlu, çalışmasından hoşnut ve yüksek huzura kavuşan müminleri müjdeler.', 'Zihni ve yüzdeki stres ifadesini gevşetir, huzurlu tebessüm hali verir.'],
  [89, 'Fecr Suresi', 'سورة الفجر', 'Mekki', 30, 639, 'Sekinet & Huzur', '“Ey huzura ermiş nefis (Nefs-i Mutmainne)” hitabıyla en yüce içsel sükuneti müjdeler.', 'Nefs merkezini itminana ve derin ruhsal barışa ulaştırır.'],
  [90, 'Beled Suresi', 'سورة البلد', 'Mekki', 20, 396, 'Tevhid & Güç', 'Zor geçidi (akabe) aşmanın yolunun merhamet, yetimi doyurma ve sabrı tavsiye olduğunu öğretir.', 'Zorluklar karşısında iradeyi güçlendirir, kalbi merhametle açar.'],
  [91, 'Şems Suresi', 'سورة الشمس', 'Mekki', 15, 528, 'Koruma & Arınma', 'Güneş ve ayın nuru üzerine yeminle nefsini arındıranın (tezkiye) mutlaka kurtulacağını bildirir.', 'Solar pleksus ve aura ışığını güneş gibi parlatır, nefsani blokajları arındırır.'],
  [92, 'Leyl Suresi', 'سورة الليل', 'Mekki', 21, 432, 'Rızık & Bereket', 'Cömertlik ve takva ile en kolay yola (yüsr) çıkarılacağını müjdeler.', 'Maddi ve manevi düğümleri çözer, kolaylık ve akış enerjisi verir.'],
  [93, 'Duhâ Suresi', 'سورة الضحى', 'Mekki', 11, 528, 'Şifa & Rahmet', '“Rabbin seni terk etmedi ve darılmadı; elbette sonun başından hayırlı olacaktır” tesellisini verir.', 'Depresif ruh halini, terk edilmişlik ve hüzün enerjisini şifalı ışığa dönüştürür.'],
  [94, 'İnşirâh Suresi', 'سورة الشرح', 'Mekki', 8, 639, 'Sekinet & Huzur', '“Şüphesiz her zorlukla beraber bir kolaylık vardır” müjdesiyle göğsü ve kalbi genişletir.', 'Göğüs daralmasını, kalp sıkışmasını ve yoğun stresi anında ferahlatır.'],
  [95, 'Tîn Suresi', 'سورة التين', 'Mekki', 8, 528, 'Şifa & Rahmet', 'İnsanın en güzel kıvamda (Ahsen-i Takvîm) yaratıldığını beyan eder.', 'Hücresel ve ruhsal fıtrat ayarını en yüksek dengeye çeker.'],
  [96, 'Alak Suresi', 'سورة العلق', 'Mekki', 19, 852, 'Basiret & Nûr', 'İlk vahiy “Oku!” emriyle ilim, kalem ve Rabbine secde edip yaklaşmayı emreder.', 'Zihinsel öğrenme, ilham ve yüksek şuur kapılarını açar.'],
  [97, 'Kadir Suresi', 'سورة القدر', 'Mekki', 5, 963, 'Basiret & Nûr', 'Bin aydan hayırlı Kadir Gecesi’nin rahmeti ve fecre kadar süren selamını (esenliği) anlatır.', 'Yüksek manevi feyiz ve tam barış (selam) enerjisiyle aurayı taçlandırır.'],
  [98, 'Beyyine Suresi', 'سورة البينة', 'Medeni', 8, 741, 'Tevhid & Güç', 'İhlasla ibadet, dosdoğru din ve iman edip salih amel işleyenlerin hayırlı akıbetini anlatır.', 'Niyeti saflaştırır, ihlas ve ruhsal berraklık kazandırır.'],
  [99, 'Zilzâl Suresi', 'سورة الزلزلة', 'Medeni', 8, 396, 'Tevhid & Güç', 'Zerre miktarı hayrın da şerrin de karşılıksız kalmayacağını hatırlatarak sorumluluk bilinci verir.', 'Bilinçli eylem ve güçlü topraklanma frekansı sağlar.'],
  [100, 'Âdiyât Suresi', 'سورة العاديات', 'Mekki', 11, 396, 'Tevhid & Güç', 'İnsanın nankörlükten sıyrılıp şükür ve uyanıklık içinde kalması gerektiğini bildirir.', 'Ataleti kırar, dinamik yaşam gücü ve şükür uyanıklığı verir.'],
  [101, 'Kâria Suresi', 'سورة القارعة', 'Mekki', 11, 417, 'Basiret & Nûr', 'İyilik terazisi ağır gelenlerin razı ve hoşnut bir hayat içinde olacağını hatırlatır.', 'Duygusal ve zihinsel dengeyi hayır yönünde ağırlaştırır.'],
  [102, 'Tekâsür Suresi', 'سورة التكاثر', 'Mekki', 8, 432, 'Sekinet & Huzur', 'Çoğaltma yarışının kalbi oyalamaması gerektiğini bildirir; kanaat ve şükür dengesine çağırır.', 'Hırs ve telaş stresini durdurur, zihinsel sükunet sağlar.'],
  [103, 'Asr Suresi', 'سورة العصر', 'Mekki', 3, 528, 'Sekinet & Huzur', 'İman, salih amel, hakkı ve sabrı tavsiye ile zamandan ve ziyandan kurtuluş reçetesini verir.', 'Zaman baskısı stresini giderir, sabır ve hakikat bilincini sabitler.'],
  [104, 'Hümeze Suresi', 'سورة الهمزة', 'Mekki', 9, 741, 'Koruma & Arınma', 'Kırıcı söz, alay ve mal biriktirme tutkusundan arınmayı öğütler.', 'Sözel ve zihinsel negatif enerji oklarını temizler.'],
  [105, 'Fîl Suresi', 'سورة الفيل', 'Mekki', 5, 396, 'Koruma & Arınma', 'Kâbe’ye saldıran güçlerin bozguna uğratılışıyla ilahi himayenin yenilmezliğini gösterir.', 'Her türlü manevi saldırı ve baskıya karşı güçlü koruma kalkanı kurar.'],
  [106, 'Kureyş Suresi', 'سورة قريش', 'Mekki', 4, 528, 'Rızık & Bereket', 'Açlıktan doyuran ve korkudan emin kılan Beyt’in Rabbine kulluğu hatırlatır.', 'Korku ve geçim kaygısını güven ve bereket enerjisine dönüştürür.'],
  [107, 'Mâûn Suresi', 'سورة الماعون', 'Mekki', 7, 639, 'Sekinet & Huzur', 'Yetimi gözetmeyi, yoksulu doyurmayı ve gösterişsiz samimi ibadeti emreder.', 'Kalbi merhamet ve samimiyetle arındırır.'],
  [108, 'Kevser Suresi', 'سورة الكوثر', 'Mekki', 3, 528, 'Rızık & Bereket', 'Bitmeyen manevi bolluk (Kevser), şükür namazı ve huzurlu bereket müjdesidir.', 'İçsel bolluk, ferahlık ve manevi bereket frekansını hızla yükseltir.'],
  [109, 'Kâfirûn Suresi', 'سورة الكافرون', 'Mekki', 6, 741, 'Koruma & Arınma', 'İnanç ve enerji sınırlarını netleştiren, yabancı tesirlere kapıyı kapatan tevhid beyanıdır.', 'Enerji alanını yabancı ve zararlı frekanslardan kesin olarak ayırır.'],
  [110, 'Nasr Suresi', 'سورة النصر', 'Medeni', 3, 528, 'Tevhid & Güç', 'Allah’ın yardımı ve fethi geldiğinde hamd ile tesbih ve istiğfar etmeyi bildirir.', 'Başarı, fetih, şükür ve manevi olgunluk rezonansı taşır.'],
  [111, 'Tebbet (Mesed) Suresi', 'سورة المسد', 'Mekki', 5, 417, 'Koruma & Arınma', 'Hakkın karşısında duran haset ve düşmanlığın kendi içinde dağılışını bildirir.', 'Kıskançlık, düşmanlık ve negatif niyet enerjilerini etkisizleştirir.'],
  [112, 'İhlâs Suresi', 'سورة الإخلاص', 'Mekki', 4, 963, 'Tevhid & Güç', 'Allah’ın birliğini (Ehad) ve her şeyin O’na muhtaç oluşunu (Samed) anlatan tevhid özüdür.', 'Bütün aurayı saf tevhid nuruyla mühürler, enerji kaçaklarını anında kapatır.'],
  [113, 'Felak Suresi', 'سورة الفلق', 'Mekki', 5, 741, 'Koruma & Arınma', 'Karanlığın, düğümlere üfleyenlerin ve hasetçinin şerrinden sabahın Rabbine sığınma duasıdır.', 'Nazar, büyü, haset ve görünmeyen gece enerjilerini bedenden ve alandan temizler.'],
  [114, 'Nâs Suresi', 'سورة الناس', 'Mekki', 6, 852, 'Koruma & Arınma', 'Kalplere sinsi vesvese veren cin ve insan şerrinden insanların Rabbine sığınma suresidir.', 'Zihin ve kalpteki vesvese, kuruntu ve paranormal varlık etkilerini tamamen siler.'],
];

export const QURAN_SURAHS_114: QuranSurahItem[] = RAW_SURAHS.map(
  ([number, name, arabicName, revelationType, verseCount, frequencyHz, healingCategory, mealSummary, benefits]) => ({
    id: `surah-${number}`,
    number,
    name,
    arabicName,
    revelationType,
    verseCount,
    frequencyHz,
    healingCategory,
    mealSummary,
    benefits,
    colorHex: CATEGORY_COLORS[healingCategory] || '#10b981',
  })
);
