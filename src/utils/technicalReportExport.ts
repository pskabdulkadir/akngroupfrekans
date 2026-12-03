import jsPDF from 'jspdf';
import { MEMBERSHIP_PACKAGES, BANK_INFO, ADMIN_PHONE, ADMIN_EMAILS } from '../utils/authManager';
import { TOTAL_HEALING_COUNT } from '../data/healingLibrary';

/**
 * Downloads a Word-compatible .doc file (HTML-based Word format with official styling, tables and formatting)
 * Word opens this natively and perfectly preserves tables, colors, headings, bullet points and fonts.
 */
export function downloadTechnicalReportWord(): void {
  const content = `
  <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
  <head>
    <meta charset='utf-8'>
    <title>AuraBio Frekans - Kurumsal ve Teknik Sistem Raporu</title>
    <style>
      body {
        font-family: 'Calibri', 'Segoe UI', Arial, sans-serif;
        font-size: 11pt;
        line-height: 1.5;
        color: #1e293b;
        background-color: #ffffff;
        margin: 20mm;
      }
      h1 {
        font-size: 20pt;
        color: #047857;
        border-bottom: 2pt solid #10b981;
        padding-bottom: 6pt;
        margin-top: 18pt;
        margin-bottom: 10pt;
      }
      h2 {
        font-size: 14pt;
        color: #0f172a;
        border-left: 4pt solid #059669;
        padding-left: 8pt;
        margin-top: 16pt;
        margin-bottom: 8pt;
      }
      h3 {
        font-size: 12pt;
        color: #334155;
        margin-top: 12pt;
        margin-bottom: 6pt;
      }
      p {
        margin-bottom: 8pt;
        text-align: justify;
      }
      ul, ol {
        margin-top: 4pt;
        margin-bottom: 8pt;
        padding-left: 20pt;
      }
      li {
        margin-bottom: 4pt;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 10pt;
        margin-bottom: 14pt;
        font-size: 10pt;
      }
      th {
        background-color: #064e3b;
        color: #ffffff;
        font-weight: bold;
        text-align: left;
        padding: 8pt;
        border: 1pt solid #047857;
      }
      td {
        padding: 7pt;
        border: 1pt solid #cbd5e1;
        vertical-align: top;
      }
      tr:nth-child(even) {
        background-color: #f8fafc;
      }
      .badge {
        display: inline-block;
        padding: 2pt 6pt;
        background-color: #ecfdf5;
        color: #047857;
        font-weight: bold;
        border-radius: 4pt;
        border: 1pt solid #a7f3d0;
      }
      .highlight-box {
        background-color: #f0fdf4;
        border-left: 4pt solid #10b981;
        padding: 10pt;
        margin-top: 10pt;
        margin-bottom: 12pt;
        border-radius: 0 6pt 6pt 0;
      }
      .footer-note {
        font-size: 9pt;
        color: #64748b;
        border-top: 1pt solid #e2e8f0;
        padding-top: 8pt;
        margin-top: 24pt;
        text-align: center;
      }
    </style>
  </head>
  <body>

    <div style="text-align: center; margin-bottom: 20pt;">
      <div style="font-size: 16pt; font-weight: bold; color: #047857; letter-spacing: 1.5pt; margin-bottom: 6pt;">AKN GLOBAL GROUP LTD • akngroupfrekans.com</div>
      <h1 style="border: none; margin-top: 2pt; margin-bottom: 4pt; color: #064e3b;">AKNGROUPFREKANS BİYO-REZONANS & ŞİFA SİSTEMİ</h1>
      <p style="font-size: 13pt; font-weight: bold; color: #059669; margin-top: 0;">KURUMSAL & BİREYSEL İŞ SUNUMU, TEKNİK MİMARİ VE PROJE TEKLİF KATALOĞU</p>
      <p style="font-size: 9pt; color: #64748b;">Resmi Platform: akngroupfrekans.com • Kurumsal Üretici: AKN Global Group Biyo-Rezonans & Frekans Enstitüsü</p>
    </div>

    <div class="highlight-box">
      <strong>YÖNETİCİ ÖZETİ:</strong> <strong>akngroupfrekans.com</strong>; 15 saniyelik canlı optik foton spektrometresi ve çoklu sensör analizi (kamera ışıkları, sensör titreşimleri, görüntü gölgelenmeleri, mikrofon ses dalgası ve renk analizi), 3D Canlı Letaif & Aura simülasyonu, <strong>Dualar (Kur'an-ı Kerim'in Tüm 114 Suresi & Meal/Frekansları)</strong>, <strong>Paranormal Enerji & Varlık Temizleme / Yıldız Yükseltme (1–30 dk terapi süreleri)</strong>, <strong>Aura-Sync Akıllı Saat Köprüsü (Web BLE)</strong>, <strong>MindSpace Studio (5 AI Modülü)</strong>, <strong>50+ Şifa Ansiklopedisi</strong>, <strong>10 Bölümlü Rapor Menüsü & 12 Bölümlü Sıralı PDF Raporlama</strong> ve Doğu-Batı sentezi <strong>${TOTAL_HEALING_COUNT}+ Kadim Şifa Frekansını</strong> tek platformda birleştiren yeni nesil dijital wellness sistemidir.
    </div>

    <h2>1. TEMEL SİSTEM ÖZELLİKLERİ VE GÜNCEL TEKNOLOJİLER (akngroupfrekans.com)</h2>
    <ul>
      <li><strong>🕌 Dualar Modülü (Kur'an-ı Kerim'in Tüm 114 Suresi):</strong> Şifa Ansiklopedisi altında yer alan, tüm 114 surenin listesi, meal açıklamaları, özel şifa frekansları ve 1, 3, 5, 10, 20, 30 dakikalık terapi süreleriyle tek tıkla yükleme altyapısı.</li>
      <li><strong>🛡️ Paranormal Temizlik, Yıldız Yükseltme & Sensör Analizi:</strong> 15 saniyelik canlı taramada kamera ışıkları, sensör titreşimleri, görüntü gölgelenmeleri, mikrofon ses dalgaları ve renk analizinden paranormal/varlık oranlarını yüzdelik olarak tespit etme; frekans yüklemesi sonrası tüm değerlerin tamamen arındırılıp temizlendiğini (%0) ve yıldız yükseltme artışını raporlama.</li>
      <li><strong>♾️ Sınırsız Çoklu Frekans Seçimi & "Taramayı Bitir" Akışı:</strong> Menüde Rapor Bölümleri dahil tüm kategorilerden sınırsız sayıda frekans seçerek yükleme ve seans tamamlandığında "Taramayı Bitir" butonuyla yüklenen tüm frekansların faydalarını içeren raporu açma.</li>
      <li><strong>📊 10 Bölümlü Açılır Rapor Menüsü & 12 Bölümlü Sıralı PDF Raporu:</strong> 1. İlim Kapı'dan 10. 3D Canlı Aura & Letaif (Öncesi/Sonrası) bölümüne kadar ekran dışına taşmayan menü listesi ve yazıları üst üste binmeyen 12 bölümlü kurumsal PDF / 13 bölümlü Word dışa aktarımı.</li>
      <li><strong>🧠 MindSpace Studio & AI Yaşam Koçu (Aura-Journal):</strong> Bütüncül terapötik perspektif ve kadim arketipler (Esma, Çakra, Element) süzgecinde sesli veya yazılı günlük analizi, duygu yoğunluk eğrileri, kişiselleştirilmiş içsel rehberlik ve frekans reçeteleri.</li>
      <li><strong>☀️ 24 Saatlik Biyo-Ritim & Circadian Synchronizer:</strong> Geleneksel Çin Tıbbı (TCM) 24 saatlik organ meridyen saatleri, biyolojik kortizol/melatonin hormon fazları ve ışık dalga boyu optimizasyonu.</li>
      <li><strong>🎙️ Sesli & Niyetli Frekans Labirenti (Voice-Intention Forge):</strong> Web Audio API çoklu osilatör mimarisi ile niyetin ses tonu üzerinden spektral analizi, taşıyıcı ve harmonik frekans sentezi, 7.83 Hz Schumann rezonansı eşliğinde interaktif labirent akortlama.</li>
      <li><strong>🌙 AI Rüya & Bilinçaltı Çözümleyicisi (Dream Decoder):</strong> Rüya metni veya ses kaydından Jungiyen/Kadim arketipleri, psiko-spiritüel anlamları ve bloke çakraları saptayıp gece frekansı reçetesi hazırlayan yapay zekâ motoru.</li>
      <li><strong>👥 Kurumsal & Aile Çemberi (Group Aura Sync):</strong> Çoklu cihazların sesle veya QR kodla eşleştiği, ortak HRV ve biyo-alan tutarlılık indeksi (Group Coherence) üreten kolektif frekans çemberi.</li>
      <li><strong>⌚ Aura-Sync Akıllı Saat Köprüsü (Web BLE):</strong> Standart Bluetooth GATT Kalp Hızı Profili (UUID 0x180D) ile anlık nabız ve HRV okuma. Taşikardi veya stres anında otomatik frekans gevşeme adaptasyonu.</li>
      <li><strong>🌌 AI Kutsal Geometri Mandala & 7 Günlük Kamplar:</strong> HTML5 Canvas tabanlı Yaşam Çiçeği, Torus, Sri Yantra geometrileri ve Kökten Taç çakraya 7 günlük arınma kampları.</li>
      <li><strong>🌿 Şifa Ansiklopedisi & 50+ Denge Matrisi:</strong> Nörolojik, dolaşım, metabolik, duygusal-ruhsal, iskelet-kas ve biyo-kalkan alanlarında 50'den fazla frekans protokolü ve 3 aşamalı takip çizelgesi.</li>
      <li><strong>Evrensel 6'lı Kadim Şifa Kütüphanesi (${TOTAL_HEALING_COUNT}+ Frekans):</strong> İslami Esma & Şifa Sureleri, Uzak Doğu 7 Çakra & Solfejyo Matrisi, 5 Kadim Element & Schumann Rezonansı, Anadolu Sufi Mûsikîsi 25 Makam Terapisi, Şamanik Davul Teta Transı ve Keltik-İskandinav Rün Akustiği.</li>
      <li><strong>💼 1,00 $ / Seans Bayi Ekosistemi & Kalıcı Oturum:</strong> 14 adet şeffaf kredi paketi, yönetici panelinde anında başvuru/ödeme onayı, sayfa yenilendiğinde en son kalınan ekranı koruma ve tek tıkla Karşılama Sayfası'na dönüş.</li>
    </ul>

    <h2>2. ŞİFA ANSİKLOPEDİSİ & 50+ HASTALIK KATEGORİ DAĞILIMI</h2>
    <table>
      <thead>
        <tr>
          <th>Kategori</th>
          <th>Hastalık Sayısı</th>
          <th>Öne Çıkan Hastalıklar</th>
          <th>Temel Frekanslar & Kadim Ekoller</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>1. Nörolojik Sistem</strong></td>
          <td>8 Hastalık</td>
          <td>Migren, Gerilim Baş Ağrısı, Trigeminal Nevralji, İnsomnia, Huzursuz Bacak Sendromu</td>
          <td>174 Hz, 432 Hz, 528 Hz • Rast & Nihavend Makamı • Ya Selam (131 Hz)</td>
        </tr>
        <tr>
          <td><strong>2. Kardiyovasküler</strong></td>
          <td>7 Hastalık</td>
          <td>Esansiyel Hipertansiyon, Taşikardi, Periferik Dolaşım & Raynaud, Aritmi</td>
          <td>528 Hz, 432 Hz, 639 Hz • Rehavi Makamı • Su Elementi (417 Hz)</td>
        </tr>
        <tr>
          <td><strong>3. Metabolik & Sindirim</strong></td>
          <td>8 Hastalık</td>
          <td>İBS (Hassas Bağırsak), Tip 2 İnsülin Direnci, Karaciğer Detoksu, Gastrit & Reflü</td>
          <td>417 Hz, 528 Hz, 317.8 Hz • Hicaz & Buselik Makamı • Ya Kuddüs (170 Hz)</td>
        </tr>
        <tr>
          <td><strong>4. Psikosomatik & Ruhsal</strong></td>
          <td>8 Hastalık</td>
          <td>Panik Atak, Yaygın Anksiyete, Majör Depresif Mizaç, Kronik Tükenmişlik (Burnout)</td>
          <td>528 Hz, 432 Hz, 639 Hz, Schumann 7.83 Hz • Uşşak Makamı • Ya Vedud (432 Hz)</td>
        </tr>
        <tr>
          <td><strong>5. İskelet & Kas Sistemi</strong></td>
          <td>8 Hastalık</td>
          <td>Fibromiyalji, Bel & Boyun Fıtığı Disk Dejenerasyonu, Romatoid Artrit, Tendinit</td>
          <td>174 Hz, 285 Hz, 528 Hz • Hüseyni Makamı • Toprak Elementi (194 Hz)</td>
        </tr>
        <tr>
          <td><strong>6. Bağışıklık & Kadim</strong></td>
          <td>11 Hastalık</td>
          <td>Kronik Yorgunluk (CFS), Alerjik Rinit, Nazar & Negatif Enerji Yükü, Ruhsal Blokaj</td>
          <td>741 Hz, 852 Hz, 963 Hz • Şamanik Teta Transı • Ya Hayy & Ya Kayyum (852 Hz)</td>
        </tr>
      </tbody>
    </table>

    <h2>3. EVRENSEL 6'LI KADİM ŞİFA EKOLÜ VE FREKANS DAĞILIMI</h2>
    <table>
      <thead>
        <tr>
          <th>Ekol / Kategori</th>
          <th>İçerik</th>
          <th>Frekans Aralığı</th>
          <th>Terapötik Etki & Enstrüman Karakteri</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>1. İslami Kadim Şifa</strong></td>
          <td>52 Frekans</td>
          <td>111 Hz – 999 Hz</td>
          <td>Ebced tabanlı Esma-i Hüsna titreşimleri (Ya Şafi 391 Hz, Ya Vedud 432 Hz vb.), Kur'an şifa ayetleri, 4-7-8 zikir nefesi ve ney tınıları.</td>
        </tr>
        <tr>
          <td><strong>2. Çakra & Solfejyo</strong></td>
          <td>50 Frekans</td>
          <td>174 Hz – 963 Hz</td>
          <td>7 temel çakra, antik solfejyo oktavları, Prana dolaşımı ve 7 metal alaşımlı Tibet şarkı söyleyen çanakları.</td>
        </tr>
        <tr>
          <td><strong>3. 5 Element & Doğa</strong></td>
          <td>50 Frekans</td>
          <td>194.18 Hz – 852 Hz</td>
          <td>Toprak (194 Hz), Su (417 Hz), Ateş (528 Hz), Hava (639 Hz), Eter (741 Hz) ve Schumann 7.83 Hz yerküre rezonansı.</td>
        </tr>
        <tr>
          <td><strong>4. Anadolu Sufi Mûsikîsi</strong></td>
          <td>50 Frekans</td>
          <td>216 Hz – 528 Hz</td>
          <td>Selçuklu ve Osmanlı darüşşifalarında uygulanan 25 kadim makam terapisi (Rast, Hicaz, Nihavend, Buselik vb.) ve Mevlevi ney taksimleri.</td>
        </tr>
        <tr>
          <td><strong>5. Şamanik Davul Transı</strong></td>
          <td>50 Frekans</td>
          <td>136.1 Hz – 432 Hz</td>
          <td>Beyni 4.5 Hz derin Teta bandına indiren 120-135 BPM monoritmik davul vuruşları, Sibirya/Altay köklenme ritimleri, ateş akustiği.</td>
        </tr>
        <tr>
          <td><strong>6. Kelt & İskandinav</strong></td>
          <td>50 Frekans</td>
          <td>285 Hz – 741 Hz</td>
          <td>13 Kutsal Kelt ağacı (Ogham takvimi), gümüş telli Keltik arp, Tagelharpa yaylısı ve Futhark rün biyo-alan koruması.</td>
        </tr>
      </tbody>
    </table>

    <h2>4. KURUMSAL ENTEGRASYON VE SEKTÖREL KULLANIM ALANLARI</h2>
    <ul>
      <li><strong>Bütüncül Tıp, Klinikler & Tamamlayıcı Sağlık Merkezleri:</strong> Akupunktur, hacamat, fitoterapi, ozon tedavisi ve biyo-rezonans seansları öncesinde ve sonrasında danışanın enerji değişimini ölçümleme ve PDF rapor sunma.</li>
      <li><strong>Spa, Termal Tesisler & Sağlıklı Yaşam (Wellness / Resort) Otelleri:</strong> VIP check-in sırasında 3 dakikalık biyo-alan analizi ve sonuca göre kişiselleştirilmiş 6 ekol masaj & frekans odası yönlendirmesi.</li>
      <li><strong>Kurumsal Şirketler & İK Departmanları:</strong> Çalışan tükenmişliğini (burnout) önleme, zihinsel odaklanma ve stres seviyesini düşürmek için 10 dakikalık MindSpace Alfa seansları ve 7 günlük arınma kampları.</li>
      <li><strong>Psikolojik Danışmanlık & Yaşam Koçluğu:</strong> Danışanın bilinçaltı enerji blokajlarını çakra ve letaif haritası üzerinden tespit ederek seans derinliğini artırma.</li>
      <li><strong>Kişisel Danışan Portalı (Üye Paneli):</strong> Her danışan için canlı kalan süre sayacı, tek tıkla lisans uzatma/yenileme mağazası, profil ve şifre güncelleme, geçmiş faturalar ve tüm aura tarama arşivlerine 7/24 kesintisiz erişim imkanı.</li>
    </ul>

    <h2>5. SİSTEM İÇERİSİNDEKİ RESMİ ÜYELİK VE LİSANS PAKETLERİ</h2>
    <p>Uygulama içerisinde tanımlı olan güncel lisans paketleri ve kurumsal fiyatlandırma tablosu aşağıdadır:</p>

    <table>
      <thead>
        <tr>
          <th>Paket Adı</th>
          <th>Süre / Kapsam</th>
          <th>Fiyat</th>
          <th>Öne Çıkan Özellikler</th>
        </tr>
      </thead>
      <tbody>
        ${MEMBERSHIP_PACKAGES.map(pkg => `
          <tr>
            <td><strong>${pkg.name}</strong> ${pkg.popular ? '<span class="badge">Popüler</span>' : ''}</td>
            <td>${pkg.durationText}</td>
            <td><strong style="color: #047857;">${pkg.priceText}</strong></td>
            <td>${pkg.features.join(' • ')}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <h2>6. RESMİ ÜRETİCİ & İLETİŞİM BİLGİLERİ</h2>
    <table>
      <tr>
        <td style="width: 30%;"><strong>Kurumsal Yapı:</strong></td>
        <td>AKN Global Group • akngroupfrekans.com</td>
      </tr>
      <tr>
        <td><strong>Resmi Web Sitesi:</strong></td>
        <td><strong style="color: #047857;">https://akngroupfrekans.com</strong></td>
      </tr>
      <tr>
        <td><strong>Sistem Heyeti:</strong></td>
        <td>akngroupfrekans.com Biyo-Rezonans & Frekans Heyeti</td>
      </tr>
      <tr>
        <td><strong>Resmi Banka:</strong></td>
        <td>${BANK_INFO.bankName}</td>
      </tr>
      <tr>
        <td><strong>Hesap Sahibi:</strong></td>
        <td>${BANK_INFO.accountHolder}</td>
      </tr>
      <tr>
        <td><strong>IBAN Numarası:</strong></td>
        <td><strong style="font-family: monospace; color: #047857;">${BANK_INFO.iban}</strong></td>
      </tr>
      <tr>
        <td><strong>İletişim & WhatsApp:</strong></td>
        <td>${ADMIN_PHONE}</td>
      </tr>
      <tr>
        <td><strong>E-Posta:</strong></td>
        <td>${ADMIN_EMAILS.join(', ')}</td>
      </tr>
    </table>

    <div class="footer-note">
      Bu teknik rapor AKN GLOBAL GROUP LTD bünyesindeki akngroupfrekans.com Kuantum Biyo-Rezonans ve Sensör Analiz Sistemi tarafından oluşturulmuştur.<br>
      © ${new Date().getFullYear()} AKN GLOBAL GROUP LTD • akngroupfrekans.com. Tüm Hakları Saklıdır.
    </div>

  </body>
  </html>
  `;

  const blob = new Blob(['\ufeff', content], {
    type: 'application/msword;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `AuraBio_Frekans_Teknik_Is_Sunumu_Raporu_${new Date().toISOString().slice(0, 10)}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Downloads a high-fidelity vector PDF version of the Technical Report using jsPDF
 */
export function downloadTechnicalReportPDF(): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  let y = 16;

  // Helper to add clean sanitized text (Turkish char normalization for PDF standard font)
  const clean = (t: string) => {
    if (!t) return '';
    return t
      .replace(/İ/g, 'I')
      .replace(/ı/g, 'i')
      .replace(/Ğ/g, 'G')
      .replace(/ğ/g, 'g')
      .replace(/Ü/g, 'U')
      .replace(/ü/g, 'u')
      .replace(/Ş/g, 'S')
      .replace(/ş/g, 's')
      .replace(/Ö/g, 'O')
      .replace(/ö/g, 'o')
      .replace(/Ç/g, 'C')
      .replace(/ç/g, 'c')
      .replace(/’/g, "'")
      .replace(/‘/g, "'")
      .replace(/“/g, '"')
      .replace(/”/g, '"');
  };

  const checkPage = (heightNeeded: number) => {
    if (y + heightNeeded > pageHeight - margin) {
      doc.addPage();
      y = 16;
      // Header on subsequent pages
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text(clean('AuraBio Frekans - Kuantum Biyo-Rezonans & Kadim Sifa Teknik Raporu (v5.5)'), margin, 10);
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, 12, pageWidth - margin, 12);
      y = 18;
    }
  };

  // Header Banner
  doc.setFillColor(6, 78, 59); // Dark emerald
  doc.roundedRect(margin, y, pageWidth - 2 * margin, 26, 3, 3, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13.5);
  doc.setFont('helvetica', 'bold');
  doc.text(clean('AKN GLOBAL GROUP - AKNGROUPFREKANS.COM'), margin + 5, y + 9);
  
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(clean('Kurumsal & Bireysel Is Sunumu, Teknik Mimari ve Kredi Paket Kataloğu'), margin + 5, y + 16);
  doc.text(clean(`akngroupfrekans.com • Tarih: ${new Date().toLocaleDateString('tr-TR')}`), margin + 5, y + 21.5);

  y += 32;

  // Section 1: Executive Summary
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(clean('1. SISTEM TANIMI VE GUNCEL YONETICI OZETI'), margin, y);
  y += 5;

  const summaryText = clean(
    `akngroupfrekans.com; 15 saniyelik canli kamera ve coklu sensor taramasi (kamera isiklari, sensor titresimleri, goruntu golgelenmeleri, mikrofon ses dalgasi ve renk analizi), 3D Canli Letaif & Aura simulasyonu, Dualar (Kuran-i Kerim'in 114 Suresi, mealleri ve 1-30 dk frekanslari), Paranormal Enerji Temizleme & Yildiz Yukseltme (1-30 dk), Rapor Bolumlerinden sinirsiz coklu frekans yukleme, "Taramayi Bitir" akisi, 10 bolumlu acilir rapor menusu ve frekans yuklemesi sonrasi %0 arinma dogrulamali 12 bolumlu PDF/Word raporlamayi tek platformda birlestiren yeni nesil dijital wellness sistemidir.`
  );
  const summaryLines = doc.splitTextToSize(summaryText, pageWidth - 2 * margin - 8);
  const summaryBoxH = 7 + summaryLines.length * 4.2;

  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, pageWidth - 2 * margin, summaryBoxH, 2, 2, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(8.3);
  doc.setFont('helvetica', 'normal');
  doc.text(summaryLines, margin + 4, y + 5.5);
  y += summaryBoxH + 5;

  // Section 2: 6 Schools
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(clean(`2. EVRENSEL 6'LI KADIM SIFA EKOLU VE ${TOTAL_HEALING_COUNT}+ FREKANS ARSIVI`), margin, y);
  y += 6;

  const schools = [
    { name: '1. Islami Kadim Sifa (52 Frekans)', desc: 'Ebced tabanli Esma-i Husna (Ya Safi 391 Hz, Ya Vedud 432 Hz), Kuran sifa sureleri, 4-7-8 zikir nefesi.' },
    { name: '2. Uzak Dogu 7 Cakra & Solfejyo (50 Frekans)', desc: 'Kokten Taca 7 enerji girdabi, 174 Hz - 963 Hz solfejyo oktavlari, 7 metalli Tibet canaklari.' },
    { name: '3. 5 Kadim Element & Doga (50 Frekans)', desc: 'Toprak (194 Hz), Su (417 Hz), Ates (528 Hz), Hava (639 Hz), Eter (741 Hz) ve Schumann 7.83 Hz yerkure rezonansi.' },
    { name: '4. Anadolu Sufi Musikisi (50 Frekans)', desc: 'Selcuklu ve Osmanli darussifalarinda uygulanan 25 kadim makam terapisi (Rast, Hicaz, Nihavend, Buselik) ve Mevlevi ney taksimleri.' },
    { name: '5. Samanik Davul Teta Transi (50 Frekans)', desc: 'Beyni 4.5 Hz derin Teta bandina kilitleyen 120-135 BPM monoritmik davul vuruslari, Sibirya/Altay koklenme ritimleri.' },
    { name: '6. Kelt & Iskandinav Akustigi (50 Frekans)', desc: '13 Kutsal Kelt agaci (Ogham), gumus telli Keltik arp, Tagelharpa yaylisi ve Futhark run biyo-alan korumasi.' }
  ];

  schools.forEach(s => {
    checkPage(12);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, pageWidth - 2 * margin, 10, 1.5, 1.5, 'FD');
    
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(4, 120, 87);
    doc.text(clean(s.name), margin + 3, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(7.5);
    doc.text(clean(s.desc), margin + 3, y + 8);
    y += 12;
  });

  y += 2;
  checkPage(40);

  // Section 3: Pricing Packages
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(clean('3. UYGULAMA ICI RESMI LISANS PAKETLERI VE FIYATLANDIRMA'), margin, y);
  y += 6;

  MEMBERSHIP_PACKAGES.forEach(pkg => {
    checkPage(18);
    doc.setFillColor(pkg.isDemo ? 240 : 255, pkg.isDemo ? 253 : 255, pkg.isDemo ? 244 : 255);
    doc.setDrawColor(pkg.popular ? 16 : 203, pkg.popular ? 185 : 213, pkg.popular ? 129 : 225);
    doc.setLineWidth(pkg.popular ? 0.4 : 0.2);
    doc.roundedRect(margin, y, pageWidth - 2 * margin, 16, 2, 2, 'FD');

    // Title & Badge
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(clean(`${pkg.name} (${pkg.durationText})`), margin + 4, y + 5);

    // Price
    doc.setFontSize(10);
    doc.setTextColor(4, 120, 87);
    doc.text(clean(pkg.priceText), pageWidth - margin - 35, y + 5);

    // Features
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const featStr = clean(pkg.features.slice(0, 3).join(' • '));
    doc.text(doc.splitTextToSize(featStr, pageWidth - 2 * margin - 8), margin + 4, y + 10);

    y += 18;
  });

  y += 2;
  checkPage(45);

  // Section 4: Corporate ROI & Value
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(clean('4. KURUMSAL FAYDALAR VE YATIRIM GETIRISI (ROI)'), margin, y);
  y += 6;

  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(5, 150, 105);
  doc.roundedRect(margin, y, pageWidth - 2 * margin, 26, 2, 2, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  const roiText = clean(
    `• Saglik & Wellness Merkezleri: Tarama oncesi yuzdelik sensor tespiti, frekans yukleme sonrasi %0 paranormal arinma ve 12 bolumlu resmi PDF cikti.\n• Spa & Bireysel Danismanlik: 114 Kur'an Suresi (Dualar), Paranormal Temizlik ve 1-30 dk terapi sureleriyle kisisel frekans seanslari.\n• Bayi Ekonomisi: Tum 14 pakette 1,00 $ / Seans sabit maliyet. Ortalama 50$ seans ucretiyle Baslangic ve Terapist paketleri kisa surede amorti edilir.`
  );
  doc.text(doc.splitTextToSize(roiText, pageWidth - 2 * margin - 8), margin + 4, y + 5);
  y += 30;

  // Section 5: Official Contact & Bank Info
  checkPage(34);
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(margin, y, pageWidth - 2 * margin, 25, 2, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(clean(`RESMI PLATFORM: akngroupfrekans.com | HESAP SAHIBI: ${BANK_INFO.accountHolder}`), margin + 4, y + 6.5);
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(clean(`BANKA: ${BANK_INFO.bankName}  |  IBAN: ${BANK_INFO.iban}`), margin + 4, y + 12.5);
  doc.text(clean(`ILETISIM: ${ADMIN_PHONE}  |  E-POSTA: ${ADMIN_EMAILS[0]}`), margin + 4, y + 18.5);

  // Download PDF
  doc.save(`akngroupfrekans_Is_Sunum_Katalogu_${new Date().toISOString().slice(0, 10)}.pdf`);
}
