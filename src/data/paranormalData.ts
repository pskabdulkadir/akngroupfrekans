export type ParanormalCategoryKey =
  | 'varlik_temizleme'
  | 'yildiz_yukseltme'
  | 'enerji_arttirma'
  | 'aura_temizleme';

export interface ParanormalProtocolItem {
  id: string;
  title: string;
  category: ParanormalCategoryKey;
  categoryLabel: string;
  frequencyHz: number;
  binauralHz: number;
  cleansingTarget: string;
  description: string;
  benefits: string;
  colorHex: string;
  badge: string;
}

export const PARANORMAL_DURATION_MINUTES = [1, 3, 5, 10, 20, 30] as const;

export const PARANORMAL_CATEGORIES: { key: 'all' | ParanormalCategoryKey; label: string; colorHex: string }[] = [
  { key: 'all', label: 'Tümü', colorHex: '#10b981' },
  { key: 'varlik_temizleme', label: 'Varlık Temizleme', colorHex: '#8b5cf6' },
  { key: 'yildiz_yukseltme', label: 'Yıldız Yükseltme', colorHex: '#f59e0b' },
  { key: 'enerji_arttirma', label: 'Enerji Arttırma', colorHex: '#10b981' },
  { key: 'aura_temizleme', label: 'Aura Temizleme', colorHex: '#06b6d4' },
];

export const PARANORMAL_PROTOCOLS: ParanormalProtocolItem[] = [
  {
    id: 'para-varlik-tam-arinma',
    title: 'Paranormal Enerji & Varlık Temizleme Protokolü',
    category: 'varlik_temizleme',
    categoryLabel: 'Enerji Varlık Temizleme',
    frequencyHz: 741,
    binauralHz: 7.83,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Tarama sensörleri ve kamera dalgalanmalarında tespit edilen negatif paranormal parazitleri ve yabancı enerji varlıklarını bedenden, mekân alanından ve auradan arındırır.',
    benefits:
      'Tespit edilen enerji varlıklarını bedenden, alandan ve auradan %0 seviyesine kadar temizler; ağırlaşma, ürperme ve enerji sızıntısı etkilerini ortadan kaldırır.',
    colorHex: '#8b5cf6',
    badge: '741 Hz • Derin Arınma',
  },
  {
    id: 'para-varlik-bag-kesme',
    title: 'Negatif Bağ Kesme & Psişik Kalkan Frekansı',
    category: 'varlik_temizleme',
    categoryLabel: 'Enerji Varlık Temizleme',
    frequencyHz: 417,
    binauralHz: 4.5,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Düşük titreşimli eklentileri, nazar ve haset kaynaklı eterik bağları keserek kişinin kendi öz biyo-frekansını bağımsız hale getirir.',
    benefits:
      'Yabancı enerji eklentilerini ve parazit dalgalarını çözer; zihin üzerindeki baskıyı kaldırarak hafiflik ve koruma sağlar.',
    colorHex: '#a855f7',
    badge: '417 Hz • Bağ Kesme',
  },
  {
    id: 'para-vesvese-karanlik-silici',
    title: 'Yüksek Frekanslı Karanlık & Vesvese Silici',
    category: 'varlik_temizleme',
    categoryLabel: 'Enerji Varlık Temizleme',
    frequencyHz: 852,
    binauralHz: 10.0,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Bilinçaltına ve çevre alanına sinmiş korku, kuruntu ve düşük frekanslı titreşimleri yüksek berraklık dalgasıyla nötralize eder.',
    benefits:
      'Ruhsal basireti açar, zihindeki parazit sesleri ve karabasan/uyku ağırlığını temizler.',
    colorHex: '#6366f1',
    badge: '852 Hz • Bilinç Arınması',
  },
  {
    id: 'para-yildiz-yukseltme-zirve',
    title: 'Yıldız Yükseltme & İlahi Nur Zırhı (Taç Rezonans)',
    category: 'yildiz_yukseltme',
    categoryLabel: 'Yıldız Yükseltme',
    frequencyHz: 963,
    binauralHz: 12.0,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Düşmüş veya zayıflamış yıldız seviyesini (%100 tam koruma bandına doğru) yukarı çeker; manevi koruma kalkanını kalınlaştırır.',
    benefits:
      'Yıldız yükseltme oranını hızla artırır, nazara ve çevresel negatif etkilere karşı yüksek ışık zırhı oluşturur.',
    colorHex: '#f59e0b',
    badge: '963 Hz • Yıldız Zirve',
  },
  {
    id: 'para-yildiz-denge-nasip',
    title: 'Yıldız Parlatma, Kısmet & Manevi Açılım',
    category: 'yildiz_yukseltme',
    categoryLabel: 'Yıldız Yükseltme',
    frequencyHz: 528,
    binauralHz: 8.0,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Auradaki donuk ve gölgeli katmanları altın-zümrüt foton ışımasına dönüştürerek kişinin manevi çekim ve yıldız enerjisini dengeler.',
    benefits:
      'Yıldız düşüklüğünden kaynaklanan tıkanıklıkları açar, özgüven ve içsel cazibeyi dengeli biçimde yükseltir.',
    colorHex: '#eab308',
    badge: '528 Hz • Yıldız Açılımı',
  },
  {
    id: 'para-yildiz-basiret',
    title: 'Koruyucu Yıldız Mührü & Gece Himaye Dalgası',
    category: 'yildiz_yukseltme',
    categoryLabel: 'Yıldız Yükseltme',
    frequencyHz: 852,
    binauralHz: 6.5,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Yükseltilen yıldız ve aura alanının tekrar düşmemesi için biyo-manyetik sınırları sabitler ve mühürler.',
    benefits:
      'Gün boyu ve gece uykuda yıldız korumasını sabit tutar, dışsal enerji düşüşlerini engeller.',
    colorHex: '#f97316',
    badge: '852 Hz • Yıldız Mührü',
  },
  {
    id: 'para-enerji-arttirma-dna',
    title: 'Hücresel Biyo-Enerji Yükleme & Canlılık Artışı',
    category: 'enerji_arttirma',
    categoryLabel: 'Enerji Arttırma',
    frequencyHz: 528,
    binauralHz: 10.5,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Yorgun, tükenmiş veya enerji sızıntısı yaşamış biyo-alanı taze fotonik güçle doldurur ve canlılık oranını hızla yükseltir.',
    benefits:
      'Biyo-enerji yükleme yüzdesini ve hücresel ATP titreşimini artırır; halsizliği giderip zindelik sağlar.',
    colorHex: '#10b981',
    badge: '528 Hz • Yüksek Enerji',
  },
  {
    id: 'para-enerji-prana-doping',
    title: 'Prana & Kalp Koheransı Güçlendirme Frekansı',
    category: 'enerji_arttirma',
    categoryLabel: 'Enerji Arttırma',
    frequencyHz: 639,
    binauralHz: 7.83,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Meridyen ve çakra hatlarındaki enerji debisini artırarak beden ile alan arasındaki yaşam gücü dolaşımını hızlandırır.',
    benefits:
      'Kalp ve sinir sistemi enerjisini dengeler, yüksek pozitif enerji yüklemesi gerçekleştirir.',
    colorHex: '#34d399',
    badge: '639 Hz • Prana Akışı',
  },
  {
    id: 'para-enerji-kok-topraklama',
    title: 'Köklenme & Elektromanyetik Güç Toparlama',
    category: 'enerji_arttirma',
    categoryLabel: 'Enerji Arttırma',
    frequencyHz: 396,
    binauralHz: 7.83,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Dağılmış biyo-alanı dünyasal temel frekansla yeniden topraklayarak bedensel dayanıklılığı ve enerji tutma kapasitesini artırır.',
    benefits:
      'Enerji kaçaklarını kapatır, fiziksel ve zihinsel güç artışı sağlar.',
    colorHex: '#ef4444',
    badge: '396 Hz • Kök Güç',
  },
  {
    id: 'para-aura-katman-onarim',
    title: 'Aura Yırtığı Onarımı & 4 Katmanlı Alan Temizleme',
    category: 'aura_temizleme',
    categoryLabel: 'Aura Temizleme',
    frequencyHz: 285,
    binauralHz: 6.0,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Eterik, astral, mental ve kausal aurik katmanlardaki çatlakları, gölge lekelerini ve renk sapmalarını onarır.',
    benefits:
      'Aurik kalkan bütünlüğünü %100 seviyesine taşır, bedeni ve yaşam alanını duru bir koruma halesiyle örter.',
    colorHex: '#06b6d4',
    badge: '285 Hz • Aura Onarımı',
  },
  {
    id: 'para-aura-saf-isik',
    title: 'Saf Işık & Mekan / Beden Aura Süpürme',
    category: 'aura_temizleme',
    categoryLabel: 'Aura Temizleme',
    frequencyHz: 432,
    binauralHz: 8.5,
    cleansingTarget: 'Beden • Biyo-Alan • Aura',
    description:
      'Kamera sensöründe gözlenen karanlık gölgelenme ve elektromanyetik kirlenmeyi harmonik 432 Hz dalgalarla temizler.',
    benefits:
      'Aura renklerini saf, parlak ve yüksek koheranslı spektruma kavuşturur; derin sekinet ve arınma sağlar.',
    colorHex: '#38bdf8',
    badge: '432 Hz • Saf Temizlik',
  },
];
