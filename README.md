# Klavye Kaptanı

Sivas Robotik Akademi için hazırlanmış, 1. ve 2. sınıf düzeyinde fare ve klavye oyunu. Fırtına, klavyenin tuşlarını altı adaya savurmuştur; öğrenci Robi ile birlikte 30 bölümü geçerek tuşları geri toplar ve sonunda adına düzenlenmiş bir başarı belgesi alır.

## Çalıştırma

Kurulum gerekmez. `index.html` dosyasına çift tıklayın ya da klasörü herhangi bir statik sunucuda (ör. GitHub Pages) yayınlayın. İnternet bağlantısı gerekmez.

## Bölümler

| Ada | Bölümler | Beceri |
| --- | --- | --- |
| 1. Fare Adası | Yıldız Avı, Dolambaçlı Yol, Renk Deposu, Sayıları Birleştir, Seçim Kutusu | Tıklama, kontrollü hareket, sürükleme, çoklu seçim |
| 2. Tuş Kasabası | Tuş Avı, Harf Balonları, Klavye Tamircisi, Kaç Tane?, Zıpla Robi! | Harf ve rakam tuşları, boşluk |
| 3. Ok Nehri | Elmas Labirenti, Nehir Gezisi, Ok Dansı, Kelime Sepeti, Hazine Odası | Ok tuşları, Enter |
| 4. Kelime Ormanı | Resimli Kelimeler, Kayıp Harf, Boşluk Köprüsü, Yanlışı Sil, Büyük Harfle Başla | Kelime yazma, silme, Shift |
| 5. Bilgisayar Odası | Dosya Düzeni, Sağ Tık Ustası, Kopyala Yapıştır, Kaydırma Kulesi, Piksel Ressam | Çift tık, sağ tık, Ctrl+C / Ctrl+V, tekerlek |
| 6. Fırtına Kalesi | Harf Yağmuru, Kelime Yarışı, Sayı Köprüsü, Kumanda Merkezi, Büyük Fırtına | Hız ve karışık beceriler |

Oyuncu eklenirken seçilen sınıf; harf kümesini, kelimeleri, hızı, hedef sayısını ve ipuçlarını değiştirir. Her bölüm hata sayısına göre 1-3 yıldız verir. Hata yapan öğrenci bölümden atılmaz.

## Öğretmen paneli

Ana ekrandaki **Öğretmen** düğmesinden açılır. Öğrencilerin ilerlemesi, sınıf değiştirme, belge alma, belgede görünecek eğitmen adı, ses ayarları, bölüm kilitlerini açma ve yedekleme buradadır. Kayıtlar yalnızca o bilgisayarın tarayıcısında tutulur.

Başarı belgesi A4 yatay olarak yazdırılabilir veya PNG olarak indirilebilir.

## Uyarlama

- Kelimeler, isimler ve 1. sınıf harf sırası: `data/words.js`
- Görseller: nesneler `js/art.js`, arka planlar `js/scenes.js` içinde kodla çizilir. Bir çizimin yerine dosya kullanmak için `data/images.js` listesine eklemek yeterlidir.
- Tek bir bölümü açmak: `index.html?bolum=7&sinif=2`

Bilgisayar İngilizce klavye düzeninde olsa da Türkçe Q klavyedeki tuş yerleri tanınır.

## Kaynaklar

Yazı tipi: Baloo 2 (SIL Open Font License, `assets/fonts`). Müzik ve efektler Web Audio ile üretilir. Robi'nin sesi tarayıcının Türkçe konuşma sesidir.
