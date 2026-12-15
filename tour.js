/* MetroM bələdçisi (15.12.2026): CEO linki tək açır, bələdçi 6 qısa hekayə ilə aparır.
   Link: .../metrom-demo/?beledci  (adi link dəyişmir, bələdçi orada görünmür)
   Quruluş: giriş ekranı → hər hekayədən əvvəl giriş kartı (kimin gözü ilə, nə görəcəksiniz, nə dəyişir) →
   addımlar (başlıq + izah, işıqlanan yer, kartda rol nişanı) → rol dəyişəndə keçid kartı → son ekran.
   Addım: as (persona), s/m (kompüter/telefon ekranı), t (başlıq), x (izah), el (işıqlanan element:
   q, txt, in, to = mətni olan ən yaxın valideynə qədər qalx, card = ən yaxın kart), act: 'click'
   (CEO özü klikləyir və ya "Davam et" ilə addım özü icra olunur), tr (rol keçid kartının mətni), top (ekranın yuxarısı).
   Mətn qaydası: mövcud vəziyyəti və rəhbərliyi tənqid edən ifadə yoxdur ("gec çatır", "itir" və s.),
   yalnız nə görünür və nə edilir.
   Hər hekayə təmiz demo vəziyyətindən başlayır (MetroDB.reset). İzləmə yoxdur.
   Test: /tmp/tourtest.py phone|desk */
(function () {
  'use strict';
  var KEY = 'metrom-tour-v4';  /* hekayələr dəyişəndə versiya artır: köhnə vəziyyət yeni addımlara düşməsin */
  try { localStorage.removeItem('metrom-tour'); } catch (e) {}
  var CH = [
    { t: 'Şirkət bir baxışda', as: 'ih', min: 4, d: 'İstiqamətlər, göstəricilər, maliyyə, layihələr, TV rejimi, diqqət tələb edənlər',
      see: 'Sizin paneliniz: bütün istiqamətlər, əsas göstəricilər, maliyyə sağlamlığı, layihələr, böyük ekran üçün TV rejimi və diqqət tələb edən məsələlər.',
      val: 'Şirkətin vəziyyəti hər səhər bir ekranda.' },
    { t: 'Qərardan icraya', as: 'ih', min: 3, d: 'Siqnal → tapşırıq → icra → siqnal yaşıl',
      see: 'Göstərici normadan çıxanda nə edilir: siqnaldan tapşırıq verilir, icraçı telefonda fotolu hesabat göndərir, siz qəbul edirsiniz və siqnal yaşıla dönür.',
      val: 'Qərardan icraya qədər hər addım bir yerdə görünür.' },
    { t: 'Elan stansiyaya çatır', as: 'hr', min: 2, d: 'HR yazır, növbətçi oxuyur, HR nəticəni görür',
      see: 'HR elanı yazır, stansiya növbətçisi onu telefonda oxuyur və iki qısa sualla təsdiqləyir, HR nəticəni canlı görür.',
      val: 'Hər elanın kimə çatdığı və necə başa düşüldüyü bilinir.' },
    { t: 'Sürücünün iş günü', as: 'surucu', min: 3, d: 'Növbə, avtobusun qəbulu, dispetçer, ehtiyat sürücü, KPI',
      see: 'Avtobus sürücüsünün bir günü: növbə, avtobusun qəbulu, dispetçerlə əlaqə, ehtiyat sürücünün təyini və KPI. Sonda hamı üçün eyni olan xidmətlər.',
      val: 'Sürücünün bütün işi bir telefondadır.' },
    { t: 'Təhlükəsizlik dövrəsi', as: 'dispetcer', min: 2, d: 'Dispetçer qeyd edir, İdarə Heyəti eyni anda görür',
      see: 'Mərkəzi dispetçer hadisəni qeyd edir, məsul xidmət və İdarə Heyəti onu eyni anda görür.',
      val: 'Hər hadisənin məsulu və gedişatı görünür.' },
    { t: 'İçəridən kadr', as: 'hr', min: 2, d: 'Vakansiya əvvəl öz işçilərinə təklif olunur',
      see: 'Vakansiya açılanda sistem uyğun işçiləri tapır, işçi təklifi telefonda görür və müraciət edir.',
      val: 'Kollektivin daxili potensialı görünür.' }
  ];
  var S = [
    /* 1 · Şirkət bir baxışda (yalnız baxış) */
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', top: 1, t: 'Sizin səhər paneliniz',
      x: 'Bütün istiqamətlər bir ekranda: Metro, BakuBus, Bakı Taksi və digərləri. Rəqəmlər sistemlərdən özü gəlir.' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: 'BakuBus' }, act: 'click', t: 'İstiqamət seçin',
      x: 'Bir toxunuşla yalnız bir istiqamətə baxmaq olur.', h: '"BakuBus" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'Sərnişin, dünən', to: 'Gəlir, dünən' }, t: 'Rəqəmlər dəyişdi',
      x: 'İndi bütün göstəricilər yalnız BakuBus üzrədir: sərnişin, qrafikə əməl, hadisələr, gəlir. Hər biri dünənlə müqayisədə.' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: 'Hamısı' }, act: 'click', t: 'Yenidən hamısı',
      x: 'Bütün istiqamətlərə qayıdaq.', h: '"Hamısı" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'Səhər xülasəsi', to: 'Əsas risk' }, me: { q: '*', txt: 'AI səhər xülasəsi', to: 'Əsas risk' }, t: 'Səhər xülasəsi',
      x: 'Günün əsas mənzərəsi üç cümlədə. Sualınız olsa, AI köməkçiyə yazmaq olur.' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'Maliyyə sağlamlığı', to: 'Nağd pul' }, me: { q: 'a, button', txt: 'Nağd pul' }, t: 'Maliyyə sağlamlığı',
      x: 'Hər zolaq bir maliyyə göstəricisidir: yaşıl normal, sarı diqqət, qırmızı kritik.' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'a', txt: 'Maliyyə ›' }, me: { q: 'a, button', txt: 'Nağd pul' }, act: 'click', t: 'Maliyyəni açın',
      x: 'Ətraflı baxmaq üçün maliyyə bölməsinə keçək.', h: 'Maliyyəni açın' },
    { c: 0, as: 'ih', s: 'IH_Maliyye', m: 'IH_TelMaliyye', top: 1, t: 'Maliyyə',
      x: 'Pul, mənfəət, borclar, investisiya və büdcə, hər biri qrafiklə. Pul ehtiyatının neçə günə çatdığı da hesablanır.' },
    { c: 0, as: 'ih', s: 'IH_Layiheler', m: 'IH_TelLayiheler', top: 1, t: 'Layihələr',
      x: 'Bütün layihələr bir siyahıda. İcra faizi mərhələlərdən hesablanır, geridə qalanlar görünür.' },
    { c: 0, as: 'ih', s: 'Main', el: { q: 'a, button', txt: 'TV rejimi' }, dOnly: 1, act: 'click', t: 'TV rejimi',
      x: 'Eyni göstəricilər böyük ekranda: İdarə Heyətinin otağı və ya dispetçer zalı üçün.', h: '"TV rejimi" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Emeliyyat_Merkezi', m: 'Emeliyyat_Merkezi', top: 1, t: 'Əməliyyat mərkəzi',
      x: 'Böyük divar ekranı üçün: üç istiqamət bir yerdə, rəqəmlər canlı yenilənir. "Növbə ilə göstər" seçiləndə istiqamətlər özü növbə ilə dəyişir.' },
    { c: 0, as: 'ih', s: 'Emeliyyat_Merkezi', m: 'Emeliyyat_Merkezi', el: { q: 'button', txt: 'Metro' }, act: 'click', t: 'İstiqamət seçin',
      x: 'Metro seçiləndə ekranda xətlərin sxemi və qatarlar görünür.', h: '"Metro" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Emeliyyat_Merkezi', m: 'Emeliyyat_Merkezi', el: { q: 'button', txt: 'Məlumat haradan gəlir?' }, t: 'Məlumat haradan gəlir?',
      x: 'Bu düymə hər göstəricinin hansı sistemdən gəldiyini göstərir. Sistemlər qoşulana qədər rəqəmlər nümunədir.' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'Diqqət tələb edir', to: 'Depo tikintisi' }, me: { q: '*', txt: 'Marşrut 12: plan', to: 'Tapşırıq ver' }, t: 'Diqqət tələb edir',
      x: 'Sistem yüzlərlə göstəricini izləyir və yalnız normadan kənara çıxanları göstərir: səbəbi və kuratoru ilə. Növbəti hekayədə bunlardan biri ilə işləyəcəyik.' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'Sizdən gözlənilir', to: 'Protokol' }, me: { q: 'a, button', txt: 'Təsdiq gözləyir' }, t: 'Sizdən gözlənilir',
      x: 'Sizin qərarınızı gözləyən təsdiqlər və qəbul ediləcək hesabatlar. Telefondan da təsdiqləmək olur.' },
    /* 2 · Qərardan icraya */
    { c: 1, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'Marşrut 12: plan', to: 'Tapşırıq ver' }, t: 'Bir siqnal: marşrut 12',
      x: 'Göstərici normadan çıxanda nə edilir? Nümunə: marşrut 12-də planda 20 avtobus, xətdə 16. Səbəb kartda yazılıb: Park №4-də təmirdə çox avtobus var.' },
    { c: 1, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: 'Tapşırıq ver', in: 'Marşrut 12' }, act: 'click', t: 'Tapşırıq verin',
      x: 'Tapşırıq birbaşa siqnaldan verilir. İcraçı və mətn özü doldurulur.', h: '"Tapşırıq ver" düyməsini basın' },
    { c: 1, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: '3 gün' }, act: 'click', t: 'Son tarix',
      x: 'Tapşırığın son tarixini seçin.', h: '"3 gün" düyməsini basın' },
    { c: 1, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: 'Göndər' }, act: 'click', t: 'Göndərin',
      x: 'Tapşırıq icraçıya gedir.', h: '"Göndər" düyməsini basın' },
    { c: 1, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'T-038', to: 'Marşrut 12' }, t: 'Tapşırıq nömrə aldı',
      x: 'T-038 siqnalın üstündə görünür: kimə verilib, hansı vəziyyətdədir.' },
    { c: 1, as: 'depo', s: 'Tapsiriqlarim', pre: { tab: 'Mənə verilən' }, el: { q: 'button', txt: 'Qəbul et, icraya başla', in: 'T-038' }, act: 'click',
      tr: 'Tapşırıq bu an Park №4 direktorunun telefonuna düşdü.', t: 'İcraçı tapşırığı görür',
      x: 'Kimdən gəlib, nə vaxta qədərdir, hamısı kartdadır. Direktor icraya başlayır.', h: '"Qəbul et, icraya başla" düyməsini basın' },
    { c: 1, as: 'depo', s: 'Tapsiriqlarim', pre: { tab: 'Mənə verilən' }, el: { q: 'button', txt: 'Hesabat göndər', in: 'T-038' }, act: 'click', t: 'Hesabat',
      x: 'İş görüləndən sonra direktor hesabat yazır.', h: '"Hesabat göndər" düyməsini basın' },
    { c: 1, as: 'depo', s: 'Tapsiriqlarim', el: { q: 'button', txt: 'Foto əlavə et' }, act: 'click', t: 'Sahədən foto',
      x: 'Hesabata foto əlavə olunur, yer və vaxtla birlikdə.', h: '"Foto əlavə et" düyməsini basın' },
    { c: 1, as: 'depo', s: 'Tapsiriqlarim', el: { q: 'button', txt: 'Göndər', in: 'Foto' }, act: 'click', t: 'Hesabatı göndərin',
      x: 'Hesabat sədrə gedir.', h: '"Göndər" düyməsini basın' },
    { c: 1, as: 'ih', s: 'Tapsiriqlarim', pre: { tab: 'Nəzarətimdə' }, el: { q: 'button', txt: 'İcranı qəbul et', in: 'T-038' }, act: 'click',
      tr: 'Öz panelinizə qayıdırsınız: hesabat gəldi.', t: 'İcranı qəbul edin',
      x: 'Hesabat və foto sizin qarşınızdadır. Qane edirsə qəbul edirsiniz, etmirsə geri qaytarırsınız.', h: '"İcranı qəbul et" düyməsini basın' },
    { c: 1, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'Yaxşılaşıb', to: 'Marşrut 12' }, t: 'Siqnal yaşıla döndü',
      x: 'Marşrut 12-də 18 avtobus xətdədir. Siqnaldan icraya qədər bütün yol bir sistemdə qaldı.' },
    /* 3 · Elan stansiyaya çatır */
    { c: 2, as: 'hr', s: 'Admin_Elan', top: 1, t: 'HR paneli: elan',
      x: 'HR elanı bir dəfə yazır və kimə gedəcəyini seçir: xətlər, depolar, parklar. Yanda telefonda necə görünəcəyi göstərilir.' },
    { c: 2, as: 'hr', s: 'Admin_Elan', el: { q: 'button', txt: 'Göndər' }, act: 'click', t: 'Göndərin',
      x: 'Elan seçilən bütün işçilərin telefonuna eyni anda düşür.', h: '"Göndər" düyməsini basın' },
    { c: 2, as: 'isci', s: 'Ana_Isci', el: { q: 'a', txt: 'Tanış olmalı' }, act: 'click',
      tr: 'Elan stansiya növbətçisi Leylanın telefonuna düşdü.', t: 'Məcburi elan',
      x: 'Məcburi elan ana ekranda son tarixi ilə durur.', h: 'Elanı açın' },
    { c: 2, as: 'isci', s: 'Stansiya_Brifinq', el: { q: 'button', txt: '23:30' }, act: 'click', t: 'Birinci sual',
      x: 'Oxuduqdan sonra iki qısa sual elanın başa düşüldüyünü yoxlayır.', h: 'Düzgün cavab: "23:30"' },
    { c: 2, as: 'isci', s: 'Stansiya_Brifinq', el: { q: 'button', txt: 'Sərnişinə elan etmək' }, act: 'click', t: 'İkinci sual',
      x: 'Qatar gecikəndə ilk addım nədir?', h: 'Düzgün cavab: "Sərnişinə elan etmək..."' },
    { c: 2, as: 'isci', s: 'Stansiya_Brifinq', el: { q: 'button', txt: 'Tanış oldum' }, act: 'click', t: 'Təsdiq',
      x: 'Leyla tanış olduğunu təsdiqləyir.', h: '"Tanış oldum" düyməsini basın' },
    { c: 2, as: 'hr', s: 'Admin_Elan', el: { q: '*', txt: 'Canlı statistika', card: 1 },
      tr: 'Yenidən HR paneli: nəticə.', t: 'Canlı statistika',
      x: 'HR görür: kim oxudu, kim testdən keçdi, kim hələ açmayıb. Açmayanlara xatırlatma özü gedir.' },
    { c: 2, as: 'isci', s: 'Ana_Isci', el: { q: '[data-block="Mənim işim"]' }, tr: 'Leylanın telefonu.', t: 'Leylanın gündəlik işi',
      x: 'Növbə jurnalı, brifinq, nasazlıq bildirişi, sərnişinə yardım. Hər peşə öz işini öz ekranında görür.' },
    /* 4 · Sürücünün iş günü */
    { c: 3, as: 'surucu', s: 'Surucu', top: 1, t: 'Sürücünün telefonu',
      x: 'Yuxarıda ad və bildirişlər, altında bugünkü növbə, dispetçerin mesajları və KPI.' },
    { c: 3, as: 'surucu', s: 'Surucu', el: { q: '*', txt: 'Bu günkü növbə', card: 1 }, t: 'Bugünkü növbə',
      x: 'Növbə, marşrut, avtobus və günün addımları: tibbi yoxlama, qəbul, xətt, təhvil.' },
    { c: 3, as: 'surucu', s: 'Surucu', el: { q: 'a', txt: 'Avtobusu qəbul et' }, act: 'click', t: 'Avtobusun qəbulu',
      x: 'Növbə avtobusun qəbulu ilə başlayır.', h: '"Avtobusu qəbul et" düyməsini basın' },
    { c: 3, as: 'surucu', s: 'Surucu_Tehvil', el: { q: 'button', txt: 'Yoxladım, avtobusu qəbul edirəm' }, act: 'click', t: 'Qəbul aktı',
      x: 'Əvvəlki sürücünün qeydi, vəziyyət, yanacaq. "Nasaz" seçilsə, təmir sexinə bildiriş özü gedir.', h: 'Aktı təsdiqləyin' },
    { c: 3, as: 'surucu', s: 'Surucu_Dispetcer', el: { q: 'button', txt: 'Oxudum' }, act: 'click', t: 'Dispetçerin mesajı',
      x: 'Sürücü "Oxudum" seçir, dispetçer bunu görür. Avtobus hərəkətdə olanda yazmaq bağlıdır.', h: '"Oxudum" düyməsini basın' },
    { c: 3, as: 'surucu', s: 'Surucu_Qrafik', el: { q: 'button', txt: 'Xəstəyəm' }, act: 'click', t: 'İşə çıxa bilmirəm',
      x: 'Ay qrafiki. Sürücü işə çıxa bilmədikdə səbəbi buradan bildirir.', h: '"Xəstəyəm" seçin' },
    { c: 3, as: 'parkdisp', s: 'Park_Dispetcer', ss: { pdTab: 'bus' }, el: { q: '[aria-label="Kamil Nəsirov: təyin et"]' }, act: 'click',
      tr: 'Bildiriş park dispetçerinə getdi.', t: 'Ehtiyat sürücü',
      x: 'Sistem qaydanı yoxlayır: 12 saat istirahəti olmayan sürücü seçilə bilməz.', h: 'Kamil Nəsirovu təyin edin' },
    { c: 3, as: 'surucu', s: 'Surucu_Qrafik', el: { q: 'span', txt: 'Ehtiyat sürücü təyin olundu' }, tr: 'Yenidən sürücünün telefonu.', t: 'Nəticə',
      x: 'Sürücü nəticəni öz telefonunda görür, avtobus xəttə çıxır.' },
    { c: 3, as: 'surucu', s: 'Surucu_KPI', el: { q: '*', txt: 'Aylıq mükafat', card: 1 }, t: 'KPI',
      x: 'Altı göstərici, hədəf və mükafata təsiri. Zəif göstəricidə qısa təlim təklif olunur.' },
    { c: 3, as: 'surucu', s: 'Sexsi', el: { q: '[data-block="Ümumi"]' }, t: 'Ümumi xidmətlər',
      x: 'Hər əməkdaş üçün eynidir: əmək haqqı, məzuniyyət, növbə qrafiki, arayış, müraciətlər.' },
    { c: 3, as: 'surucu', s: 'Surucu_Maas', el: { q: '*', txt: 'Kartınıza köçürülən', card: 1 }, t: 'Əmək haqqının açıqlaması',
      x: 'Hər əlavə və çıxılan məbləğ ayrıca sətirdə, səbəbi ilə. İşçi hesablamanı özü görür.' },
    /* 5 · Təhlükəsizlik dövrəsi */
    { c: 4, as: 'dispetcer', s: 'Dispetcer', top: 1, t: 'Dispetçerin ekranı',
      x: 'Aktiv hadisələr, cavab gözləyənlər və bu gün bağlananlar bir baxışda.' },
    { c: 4, as: 'dispetcer', s: 'Dispetcer', el: { q: 'nav[data-rnav] button' }, act: 'click', t: 'Yeni hadisə',
      x: 'Yeni hadisə aşağıdakı "+" düyməsi ilə qeyd olunur.', h: '"+" düyməsinə basın' },
    { c: 4, as: 'dispetcer', s: 'Tehlukesizlik', el: { q: '[data-sheet] button', txt: 'Göndər' }, act: 'click', t: 'Hadisəni qeyd edin',
      fill: [['[data-sheet] input[placeholder^="Yer"]', 'Qırmızı xətt · "Nizami" stansiyası'], ['[data-sheet] input[placeholder^="Qısa"]', 'Eskalator №2 dayandı'], ['[data-sheet] textarea', 'Sərnişinlər pilləkənə yönləndirilir, sahə bağlanıb.']],
      x: 'Səviyyə, yer, qısa məzmun və məsul xidmət. Nümunə doldurulub.', h: '"Göndər" düyməsini basın' },
    { c: 4, as: 'ih', s: 'IH_Tehlukesizlik', m: 'IH_TelTehlukesizlik', el: { q: '*', txt: 'Eskalator №2 dayandı', card: 1 },
      tr: 'Eyni anda İdarə Heyətinin ekranında.', t: 'İdarə Heyəti görür',
      x: 'Hadisə, məsul xidmət və cavab vəziyyəti görünür. Lazım olsa, buradan göstəriş yazılır.' },
    /* 6 · İçəridən kadr */
    { c: 5, as: 'hr', s: 'HR_Vakansiya', top: 1, t: 'HR paneli: vakansiya',
      x: 'Yeni vakansiya açılır. Sistem əvvəl öz işçilərinə baxır: bacarıq, təlim və sertifikat üzrə uyğunluq faizi.' },
    { c: 5, as: 'hr', s: 'HR_Vakansiya', el: { q: 'button', txt: 'dəvət göndər' }, act: 'click', t: 'Dəvət',
      x: 'HR uyğun işçilərə dəvət göndərir.', h: 'Dəvət göndərin' },
    { c: 5, as: 'isci', s: 'Isci_Vakansiya', el: { q: 'button', txt: 'Müraciət et' }, act: 'click',
      tr: 'Təklif Leylanın telefonuna düşdü.', t: 'Müraciət',
      x: 'Leyla vakansiyanın niyə ona uyğun olduğunu görür. CV profildən özü gedir.', h: '"Müraciət et" düyməsini basın' },
    { c: 5, as: 'hr', s: 'HR_Vakansiya', el: { q: '*', txt: 'Müraciət etdi', card: 1 }, tr: 'Yenidən HR paneli.', t: 'HR müraciəti görür',
      x: 'Uyğun işçi öz kollektivindən tapılır.' },
    { c: 5, as: 'isci', s: 'Isci_Karyera', el: { q: '*', txt: 'Növbə rəisi', card: 1 }, tr: 'Leylanın telefonu.', t: 'Karyera yolu',
      x: 'Hər işçi növbəti vəzifəyə gedən yolu və qalan təlimləri özü görür.' }
  ];
  var FIRST = CH.map(function (c, k) { for (var i = 0; i < S.length; i++) if (S[i].c === k) return i; return 0; });

  /* ---------- yaddaş ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var urlOn = /[?&](beledci|bələdçi|b%C9%99l%C9%99d%C3%A7i|tur)\b/i.test(location.search);
  var st = load() || { on: false, i: 0, done: [], seen: false };
  if (!urlOn && !st.seen) return;
  var A = function () { return window.MetroApp; };
  var D = function () { return window.MetroDB; };
  var phone = function () { return A() && A().isPhone(); };

  /* ---------- görünüş ---------- */
  var css = document.createElement('style');
  css.textContent = [
    'html.tour-on #demonav, html.tour-on .wbar, html.tour-on #wrap > a.home {display:none!important}',
    '.tr-dim{position:fixed;z-index:9000;background:rgba(15,24,48,.55)}',
    '.tr-dim.pass{pointer-events:none}',
    '.tr-ring{position:fixed;z-index:9001;border:2px solid #FFFFFF;border-radius:14px;box-shadow:0 0 0 4px #2B4C9B;pointer-events:none}',
    '.tr-card{position:fixed;z-index:9002;background:#FFFFFF;color:#1C2740;border-radius:18px;padding:16px 18px;font:500 14px/1.5 VisbyCF,Inter,system-ui,sans-serif;box-shadow:0 12px 40px rgba(15,24,48,.3);display:flex;flex-direction:column;gap:10px;box-sizing:border-box}',
    '.tr-card .who{display:flex;align-items:center;gap:10px}',
    '.tr-av{flex:none;width:34px;height:34px;border-radius:50%;background:#1C2740;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600}',
    '.tr-who{display:flex;flex-direction:column;min-width:0}.tr-who b{font-size:13px;font-weight:600}.tr-who span{font-size:12px;color:#5B6475}',
    '.tr-card .k{font-size:12px;color:#5B6475;border-top:1px solid #EEF0F3;padding-top:10px}',
    '.tr-card .k b{color:#1C2740;font-weight:600}',
    '.tr-card h3{font-size:17px;font-weight:600;margin:0;line-height:1.3}',
    '.tr-card .h{font-size:13px;font-weight:600;color:#2B4C9B}',
    '.tr-bar{display:flex;gap:3px}.tr-bar i{flex:1;height:4px;border-radius:2px;background:#E6E8EC}.tr-bar i.on{background:#1C2740}',
    '.tr-row{display:flex;gap:8px;align-items:center}',
    '.tr-b{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #C9CFDA;background:#FFFFFF;color:#1C2740;font:600 14px VisbyCF,Inter,sans-serif;cursor:pointer}',
    '.tr-b.p{background:#1C2740;border-color:#1C2740;color:#FFFFFF;flex:1}',
    '.tr-b:disabled{opacity:.4;cursor:default}',
    '.tr-l{border:none;background:none;padding:6px 0;font:600 13px VisbyCF,Inter,sans-serif;color:#5B6475;cursor:pointer}',
    '.tr-arrow{position:absolute;width:14px;height:14px;background:#FFFFFF;transform:rotate(45deg)}',
    '.tr-modal{position:fixed;inset:0;z-index:9050;background:rgba(15,24,48,.62);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}',
    '.tr-mcard{background:#FFFFFF;color:#1C2740;border-radius:20px;padding:22px 22px 18px;width:100%;max-width:440px;box-sizing:border-box;font:500 15px/1.55 VisbyCF,Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:12px;box-shadow:0 16px 48px rgba(15,24,48,.35);max-height:100%;overflow-y:auto}',
    '.tr-mcard .kk{font-size:13px;color:#5B6475}',
    '.tr-mcard h2{font-size:24px;font-weight:600;margin:0;line-height:1.25}',
    '.tr-mcard .lbl{font-size:12px;color:#5B6475;margin-bottom:2px}',
    '.tr-mcard .box{border-top:1px solid #EEF0F3;padding-top:10px}',
    '.tr-full{position:fixed;inset:0;z-index:9100;background:#1C2740;color:#FFFFFF;overflow-y:auto;font:500 15px/1.55 VisbyCF,Inter,system-ui,sans-serif}',
    '.tr-in{max-width:520px;margin:0 auto;padding:36px 22px 28px;display:flex;flex-direction:column;gap:16px;box-sizing:border-box;min-height:100%}',
    '.tr-full h1{font-size:28px;font-weight:600;margin:0;line-height:1.2}',
    '.tr-full .sub{color:#C9CFDA;font-size:14px}',
    '.tr-how{background:#2B3A5C;border-radius:14px;padding:12px 14px;font-size:14px;display:flex;flex-direction:column;gap:6px}',
    '.tr-logo{width:44px;height:44px;border-radius:12px;background:#D7261E;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:600}',
    '.tr-list{display:flex;flex-direction:column;border-top:1px solid #3A4B78}',
    '.tr-it{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #3A4B78;align-items:flex-start;background:none;border-left:0;border-right:0;border-top:0;color:inherit;text-align:left;font:inherit;width:100%}',
    'button.tr-it{cursor:pointer}',
    '.tr-it .n{flex:none;width:26px;height:26px;border-radius:50%;border:1px solid #6B7AA0;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600}',
    '.tr-it .n.ok{background:#FFFFFF;color:#1C2740;border-color:#FFFFFF}',
    '.tr-it b{font-weight:600;display:block}.tr-it span{color:#C9CFDA;font-size:13px}',
    '.tr-go{min-height:52px;border-radius:14px;border:none;background:#FFFFFF;color:#1C2740;font:600 16px VisbyCF,Inter,sans-serif;cursor:pointer}',
    '.tr-go2{min-height:48px;border-radius:14px;border:1px solid #6B7AA0;background:transparent;color:#FFFFFF;font:600 15px VisbyCF,Inter,sans-serif;cursor:pointer}',
    '.tr-foot{color:#9AA6C4;font-size:12px;margin-top:auto}',
    '.tr-pill{position:fixed;z-index:8999;left:12px;bottom:12px;min-height:40px;padding:0 14px;border-radius:20px;border:none;background:#1C2740;color:#FFFFFF;font:600 13px VisbyCF,Inter,sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(15,24,48,.3)}',
    'body.is-phone .tr-pill{bottom:84px}',
    'html.tour-lens #stage{padding-top:44px!important;box-sizing:border-box}',
    'html.tour-lens body.is-phone-desk #stage{padding-top:60px!important}',
    '.tr-lens{position:fixed;top:0;left:0;right:0;height:44px;z-index:9004;display:flex;align-items:center;gap:10px;padding:0 12px;box-sizing:border-box;color:#FFFFFF;font:500 12px/1.3 VisbyCF,Inter,system-ui,sans-serif}',
    '.tr-lens.own{background:#1C2740}.tr-lens.oth{background:#1D6B63}',
    '.tr-lt{display:flex;flex-direction:column;min-width:0;flex:1}.tr-lt b{font-size:13px;font-weight:600}.tr-lt span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.9}',
    '.tr-lc{flex:none;font-size:12px;opacity:.85}',
    'html.tour-oth body::after{content:"";position:fixed;left:0;right:0;bottom:0;top:44px;border:4px solid #1D6B63;pointer-events:none;z-index:8995}',
    '.tr-av.oth{background:#1D6B63}.tr-av.sm{width:28px;height:28px;font-size:11px;background:rgba(255,255,255,.18)}.tr-av.big{width:56px;height:56px;font-size:18px;background:#FFFFFF;color:#1C2740}.tr-av.big.oth{color:#1D6B63}',
    '.tr-swap{background:#1C2740}.tr-sw{display:flex;align-items:stretch;gap:10px}',
    '.tr-p{flex:1;border-radius:16px;padding:14px;background:#2B3A5C;display:flex;flex-direction:column;gap:6px;align-items:flex-start;min-width:0}.tr-p.oth{background:#1D6B63}',
    '.tr-p b{font-size:15px;font-weight:600}.tr-p span{font-size:13px;color:#DDE3EE}.tr-p .tr-pl{font-size:12px;opacity:.8}',
    '.tr-arr{align-self:center;font-size:24px;color:#C9CFDA}',
    '.tr-big{font-size:20px;font-weight:600;line-height:1.35}'
  ].join('\n');
  document.head.appendChild(css);
  function E(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* telefonda "toxunun", kompüterdə "klikləyin" */
  function verb(t) { var ph = phone(); return String(t).replace(/düyməsin[iə] basın/g, ph ? 'düyməsinə toxunun' : 'düyməsini klikləyin').replace(/düyməni basın/g, ph ? 'düyməyə toxunun' : 'düyməni klikləyin'); }
  var layer = E('div'); layer.id = 'tour'; document.body.appendChild(layer);

  /* ---------- kim və hansı cihaz ---------- */
  function roleOf(key) { var d = D(); return d && d.ROLES ? d.ROLES.filter(function (r) { return r.id === key; })[0] : null; }
  function who(key) {
    var r = roleOf(key) || { name: '', short: '' };
    var named = r.name && r.name.charAt(0) !== '[';
    var LBL = { ih: 'İdarə Heyətinin sədri', depo: 'Park №4 direktoru', surucu: 'Avtobus sürücüsü', isci: 'Stansiya növbətçisi', hr: 'HR mütəxəssisi', parkdisp: 'Park dispetçeri', dispetcer: 'Mərkəzi dispetçer' };
    var label = LBL[key] || r.short || r.title || '';
    var ini = named ? r.name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2) : 'İH';
    return { ini: ini, label: label, name: named ? r.name : '', own: key === 'ih' };
  }
  function device() {
    var c = document.body.classList, sc = A() && A().current ? A().current() : '';
    if (sc === 'Emeliyyat_Merkezi') return 'TV ekranı';
    return (c.contains('is-wide') || c.contains('is-wide-phone')) ? 'kompüter ekranı' : 'telefon';
  }

  /* ---------- element axtarışı ---------- */
  function root() { return document.getElementById('box') || document.body; }
  function txtOf(e) { return (e.innerText || e.textContent || '').replace(/\s+/g, ' '); }
  function find(sp) {
    if (!sp) return null;
    var c = Array.prototype.slice.call(root().querySelectorAll(sp.q || 'button, a'));
    if (sp.txt) c = c.filter(function (e) { return txtOf(e).indexOf(sp.txt) >= 0; });
    if (sp.q === '*') c = c.filter(function (e) { return !Array.prototype.some.call(e.children, function (k) { return txtOf(k).indexOf(sp.txt) >= 0; }); });
    if (sp.in) c = c.filter(function (e) {
      for (var p = e.parentElement, k = 0; p && k < 9; p = p.parentElement, k++) {
        var same = Array.prototype.filter.call(p.querySelectorAll(sp.q || 'button, a'), function (x) { return !sp.txt || txtOf(x).indexOf(sp.txt) >= 0; }).length;
        if (same > 1) return false;
        if (txtOf(p).indexOf(sp.in) >= 0) return true;
      }
      return false;
    });
    c = c.filter(function (e) { return e.getClientRects().length > 0; });
    var el = c[0] || null;
    if (el && sp.to) { for (var p = el, k = 0; p && p !== root() && k < 10; p = p.parentElement, k++) if (txtOf(p).indexOf(sp.to) >= 0) { el = p; break; } }
    else if (el && sp.card) el = cardOf(el);
    return el;
  }
  function cardOf(el) {
    for (var p = el.parentElement, k = 0; p && p !== root() && k < 8; p = p.parentElement, k++) {
      var cs = getComputedStyle(p), r = parseFloat(cs.borderTopLeftRadius) || 0, bg = cs.backgroundColor;
      if (r >= 12 && bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && p.offsetWidth < root().offsetWidth * 0.98 + 40) return p;
    }
    return el;
  }
  function toTop() {
    window.scrollTo(0, 0);
    Array.prototype.forEach.call(root().querySelectorAll('*'), function (e) { if (e.scrollTop > 0) e.scrollTop = 0; });
  }

  /* ---------- bələdçi ---------- */
  var cur = -1, timer = null, target = null, advancing = false, pill = null, lastAs = null;
  function setPersona(key) {
    if (!A() || !D()) return;
    A().demoSet(key);
    if (D().setDemoAs) D().setDemoAs(key);
    var ro = roleOf(key);
    if (D().setBoardDir && ro && ro.fam === 0) D().setBoardDir('all');
  }
  function screenOf(s) { return (phone() && s.m) ? s.m : s.s; }
  function elOf(s) { return (phone() && s.me) ? s.me : s.el; }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function clearUI() { stopTimer(); layer.innerHTML = ''; target = null; }
  function stop(keepPill) {
    clearUI(); lensOff(); document.documentElement.classList.remove('tour-on');
    st.on = false; save(st);
    if (keepPill !== false) showPill();
  }
  function showPill() {
    if (pill) pill.remove();
    pill = E('button', 'tr-pill', 'Bələdçi');
    pill.type = 'button'; pill.setAttribute('aria-label', 'Bələdçini aç');
    pill.onclick = function () { pill.remove(); pill = null; welcome(); };
    document.body.appendChild(pill);
  }
  function markDone(c) { st.done = st.done || []; if (st.done.indexOf(c) < 0) st.done.push(c); save(st); }
  function goScreen(s, force) {
    var scr = screenOf(s);
    if (A().current() !== scr) A().go(scr); else if (force) A().show();
  }
  /* hekayəni başlat: demo sıfırlanır, ekran arxada açılır, üstündə giriş kartı */
  function startChapter(k) {
    if (D() && D().reset) D().reset();
    var i = FIRST[k], s = S[i];
    setPersona(s.as);
    goScreen(s, true);
    document.documentElement.classList.add('tour-on');
    cur = i; lastAs = s.as; st.on = true; st.i = i; st.seen = true; save(st);
    setTimeout(toTop, 300);
    intro(k);
  }
  function intro(k) {
    clearUI(); lens(S[FIRST[k]]);
    var c = CH[k], w = who(c.as);
    var m = E('div', 'tr-modal'), card = E('div', 'tr-mcard');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Hekayə ' + (k + 1));
    var n = S.filter(function (x) { return x.c === k && !skip(x); }).length;
    card.innerHTML = '<div class="kk">Hekayə ' + (k + 1) + ' / ' + CH.length + ' · təxminən ' + c.min + ' dəqiqə · ' + n + ' addım</div>' +
      '<h2>' + esc(c.t) + '</h2>' +
      '<div class="box"><div class="lbl">Kimin gözü ilə</div><div style="display:flex;gap:10px;align-items:center"><span class="tr-av' + (w.own ? '' : ' oth') + '">' + esc(w.ini) + '</span><span class="tr-who"><b>' + (w.own ? 'Siz · ' + esc(w.label) : esc(w.label)) + '</b><span>' + (w.own ? 'sizin paneliniz · ' : esc(w.name ? w.name + ' · ' : '') + 'əməkdaşın ekranı · ') + esc(device()) + '</span></span></div></div>' +
      '<div class="box"><div class="lbl">Nə görəcəksiniz</div>' + esc(c.see) + '</div>' +
      '<div class="box"><div class="lbl">Nə dəyişir</div>' + esc(c.val) + '</div>' +
      '<div class="tr-row" style="margin-top:4px"><button type="button" class="tr-b" data-a="menu">Hekayələr</button><button type="button" class="tr-b p" data-a="go">Başla ›</button></div>';
    card.onclick = function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      m.remove();
      if (a === 'go') show(cur); else welcome();
    };
    m.appendChild(card); layer.appendChild(m);
  }
  function transit(s, then) {
    clearUI(); lens(s);
    var w = who(s.as), prev = S[cur - 1] || null, f = prev ? who(prev.as) : who('ih');
    var m = E('div', 'tr-full tr-swap'), inn = E('div', 'tr-in');
    function pane(x, lbl) { return '<div class="tr-p' + (x.own ? '' : ' oth') + '"><span class="tr-pl">' + lbl + '</span><span class="tr-av big' + (x.own ? '' : ' oth') + '">' + esc(x.ini) + '</span><b>' + esc(x.own ? 'Sizin paneliniz' : x.label) + '</b><span>' + esc(x.own ? x.label : (x.name || '')) + '</span></div>'; }
    inn.innerHTML = '<div class="sub">Hekayə ' + (s.c + 1) + ' / ' + CH.length + ' · ' + esc(CH[s.c].t) + '</div>' +
      '<h1>' + (w.own ? 'Öz panelinizə qayıdırsınız' : 'Ekran dəyişir') + '</h1>' +
      '<div class="tr-sw">' + pane(f, 'bu ana qədər') + '<span class="tr-arr" aria-hidden="true">→</span>' + pane(w, 'indi') + '</div>' +
      '<div class="tr-big">' + esc(s.tr || '') + '</div>' +
      (w.own ? '' : '<div class="sub">Bu ekranı ' + esc(w.name || w.label) + ' görür. Siz onun gördüyünü görürsünüz: yuxarıdakı yaşıl zolaq və çərçivə bunu göstərir.</div>') +
      '<div class="tr-row" style="margin-top:8px"><button type="button" class="tr-go2" style="flex:none;width:56px;font-size:22px" data-a="back" aria-label="Əvvəlki addım">‹</button><button type="button" class="tr-go" style="flex:1" data-a="go">' + (w.own ? 'Panelə qayıt ›' : 'Onun ekranına keç ›') + '</button></div>';
    inn.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      m.remove();
      if (b.getAttribute('data-a') === 'go') then(); else prevStep();
    };
    m.appendChild(inn); layer.appendChild(m);
  }
  /* yuxarıdakı daimi zolaq: kimin ekranındasınız */
  var lensEl = null;
  function lens(s) {
    if (!lensEl) { lensEl = E('div', 'tr-lens'); lensEl.setAttribute('role', 'status'); document.body.appendChild(lensEl); }
    var w = who(s.as);
    lensEl.className = 'tr-lens ' + (w.own ? 'own' : 'oth');
    lensEl.innerHTML = '<span class="tr-av sm">' + esc(w.ini) + '</span><span class="tr-lt"><b>' + (w.own ? 'Sizin paneliniz' : 'Əməkdaşın ekranı') + '</b><span>' + esc(w.label) + (w.name ? ' · ' + esc(w.name) : '') + ' · ' + esc(device()) + '</span></span>' +
      '<span class="tr-lc">Hekayə ' + (s.c + 1) + ' / ' + CH.length + '</span>';
    var on = document.documentElement.classList;
    if (!on.contains('tour-lens')) { on.add('tour-lens'); window.dispatchEvent(new Event('resize')); }
    on.toggle('tour-oth', !w.own);
  }
  function lensOff() {
    if (lensEl) { lensEl.remove(); lensEl = null; }
    var on = document.documentElement.classList;
    if (on.contains('tour-lens')) { on.remove('tour-lens'); on.remove('tour-oth'); window.dispatchEvent(new Event('resize')); }
  }
  /* növbəti addıma keç (naviqasiya, lazım olsa rol keçid kartı) */
  function enter(i) {
    if (pill) { pill.remove(); pill = null; }
    while (i < S.length && skip(S[i])) i++;
    if (i >= S.length) { markDone(S[S.length - 1].c); finale(); return; }
    var s = S[i], prev = S[cur];
    if (prev && i > cur && s.c !== prev.c) { markDone(prev.c); startChapter(s.c); return; }
    advancing = false;
    var chg = !!(s.as && s.as !== lastAs);
    setPersona(s.as);
    if (s.ss) try { Object.keys(s.ss).forEach(function (k) { sessionStorage.setItem(k, s.ss[k]); }); } catch (e) {}
    goScreen(s, chg);                   /* eyni ekranda açıq formanı saxla */
    document.documentElement.classList.add('tour-on');
    cur = i; lastAs = s.as; st.on = true; st.i = i; st.seen = true; save(st);
    clearUI();
    if (chg) transit(s, function () { show(i); }); else show(i);
  }
  function prevStep() {
    if (cur <= 0) return;
    var s = S[cur];
    if (cur === FIRST[s.c]) { intro(s.c); return; }
    cur = cur - 1; while (cur > 0 && skip(S[cur])) cur--; st.i = cur; save(st);
    var p = S[cur]; setPersona(p.as); lastAs = p.as;
    goScreen(p, true);
    show(cur);
  }
  /* addımın elementini tap, işıqlandır, kartı göstər */
  function show(i) {
    var s = S[i], tries = 0;
    clearUI(); lens(s);
    var t0 = setInterval(function () {
      tries++;
      if (cur !== i) { clearInterval(t0); return; }
      if (s.pre && s.pre.tab && tries === 2) { var tb = find({ q: 'button', txt: s.pre.tab }); if (tb) tb.click(); }
      if (s.fill && tries === 3) s.fill.forEach(function (f) { var e = root().querySelector(f[0]); if (e && !e.value) { var pr = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(pr, 'value').set.call(e, f[1]); e.dispatchEvent(new Event('input', { bubbles: true })); } });
      var sp = elOf(s), el = sp ? find(sp) : null;
      if ((!sp && tries >= 3) || (el && tries >= 3) || tries > 16) {
        clearInterval(t0);
        target = el;
        if (s.top) toTop();
        else if (el) { try { el.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (e) { el.scrollIntoView(); } }
        draw();
      }
    }, 200);
  }
  function skip(x) { return !!(x && x.dOnly && phone()); }  /* yalnız kompüterdə olan addım */
  function next() { if (cur < S.length - 1) enter(cur + 1); else { markDone(S[cur].c); finale(); } }
  function draw() {
    var s = S[cur]; if (!s) return;
    layer.innerHTML = '';
    var wideP = document.body.classList.contains('is-wide-phone');  /* telefonda kompüter ekranı: bütün ekran işıqlanır */
    var sp = elOf(s), spot = !!(sp && (target || wideP));
    var dims = spot ? [0, 1, 2, 3].map(function () { var d = E('div', 'tr-dim' + (s.act ? '' : ' pass')); layer.appendChild(d); return d; }) : [];
    var ring = spot ? E('div', 'tr-ring') : null; if (ring) layer.appendChild(ring);
    var inCh = S.filter(function (x) { return x.c === s.c && !skip(x); }), pos = inCh.indexOf(s) + 1;
    var done = s.act && !target, w = who(s.as);
    var bars = inCh.map(function (x, k) { return '<i class="' + (k < pos ? 'on' : '') + '"></i>'; }).join('');
    var card = E('div', 'tr-card');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Bələdçi');
    card.innerHTML = '<div class="who"><span class="tr-av' + (w.own ? '' : ' oth') + '">' + esc(w.ini) + '</span><span class="tr-who"><b>' + (w.own ? 'Sizin paneliniz' : 'Əməkdaşın ekranı · ' + esc(w.label)) + '</b><span>' + (w.own ? esc(w.label) + ' · ' : esc(w.name ? w.name + ' · ' : '')) + esc(device()) + '</span></span></div>' +
      '<h3>' + esc(s.t || '') + '</h3><div>' + esc(s.x) + '</div>' +
      (s.act ? '<div class="h">' + (done ? 'Bu addım artıq edilib, davam edin.' : wideP ? 'Bu ekran kompüter üçündür. "Davam et" seçin, addım özü icra olunacaq.' : esc(verb(s.h || 'İşıqlanan düyməni basın')) + ' və ya "Davam et" seçin') + '</div>' : '') +
      '<div class="tr-bar" aria-hidden="true">' + bars + '</div>' +
      '<div class="tr-row"><button type="button" class="tr-b" data-a="back" aria-label="Əvvəlki addım"' + (cur === 0 ? ' disabled' : '') + '>‹</button>' +
      '<button type="button" class="tr-b p" data-a="next">' + (s.act && !done ? 'Davam et ›' : (pos === inCh.length ? (s.c === CH.length - 1 ? 'Sona keç ›' : 'Növbəti hekayə ›') : 'Növbəti ›')) + '</button></div>' +
      '<div class="k">Hekayə <b>' + (s.c + 1) + ' / ' + CH.length + '</b> · ' + esc(CH[s.c].t) + ' · addım ' + pos + ' / ' + inCh.length + '</div>' +
      '<div class="tr-row" style="justify-content:space-between"><button type="button" class="tr-l" data-a="menu">Hekayələr</button><button type="button" class="tr-l" data-a="close">Bələdçini bağla</button></div>';
    var arrow = E('span', 'tr-arrow'); card.appendChild(arrow);
    card.onclick = function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'back') prevStep();
      else if (a === 'next') { if (s.act && target && document.contains(target)) { var t = find(sp) || target; t.click(); } else next(); }
      else if (a === 'menu') welcome();
      else if (a === 'close') stop();
    };
    layer.appendChild(card);
    function place() {
      var vw = window.innerWidth, vh = window.innerHeight, r = null;
      if (spot) {
        if (wideP && document.getElementById('box')) r = document.getElementById('box').getBoundingClientRect();
        else { var t2 = (target && document.contains(target)) ? target : find(sp); if (t2) { target = t2; r = t2.getBoundingClientRect(); } }
      }
      var pad = 6;
      if (r && r.width) {
        var L = Math.max(0, r.left - pad), T = Math.max(44, r.top - pad), R = Math.min(vw, r.right + pad), B = Math.min(vh, r.bottom + pad);
        dims[0].style.cssText = 'left:0;top:0;width:100%;height:' + T + 'px';
        dims[1].style.cssText = 'left:0;top:' + B + 'px;width:100%;height:' + Math.max(0, vh - B) + 'px';
        dims[2].style.cssText = 'left:0;top:' + T + 'px;width:' + L + 'px;height:' + (B - T) + 'px';
        dims[3].style.cssText = 'left:' + R + 'px;top:' + T + 'px;width:' + Math.max(0, vw - R) + 'px;height:' + (B - T) + 'px';
        ring.style.cssText = 'left:' + L + 'px;top:' + T + 'px;width:' + (R - L) + 'px;height:' + (B - T) + 'px';
      } else if (spot) {
        dims[0].style.cssText = 'left:0;top:0;width:100%;height:100%'; [1, 2, 3].forEach(function (k) { dims[k].style.cssText = 'display:none'; });
        ring.style.cssText = 'display:none';
      }
      var ch = card.offsetHeight || 260;
      arrow.style.display = 'none';
      if (vw < 600) {                         /* telefon: kart aşağıda və ya yuxarıda, işıqlanan yeri örtmür */
        var low = !r || r.bottom < vh - ch - 20;
        card.style.cssText = 'left:8px;right:8px;' + (low ? 'bottom:8px' : 'top:52px');
        return;
      }
      var cw = 380, x, y, side = null;           /* kompüter: kart işıqlanan yerin yanında, ox ilə */
      if (!r || !r.width || (r.width > vw * 0.7 && r.height > vh * 0.6)) { x = vw - cw - 24; y = vh - ch - 24; }
      else if (r.right + 18 + cw < vw - 12) { x = r.right + 18; y = r.top + r.height / 2 - ch / 2; side = 'left'; }
      else if (r.left - 18 - cw > 12) { x = r.left - 18 - cw; y = r.top + r.height / 2 - ch / 2; side = 'right'; }
      else if (r.bottom + 18 + ch < vh - 12) { x = r.left + r.width / 2 - cw / 2; y = r.bottom + 18; side = 'top'; }
      else { x = r.left + r.width / 2 - cw / 2; y = r.top - 18 - ch; side = 'bottom'; }
      x = Math.max(12, Math.min(vw - cw - 12, x)); y = Math.max(56, Math.min(vh - ch - 12, y));
      card.style.cssText = 'width:' + cw + 'px;left:' + x + 'px;top:' + y + 'px';
      if (side && r) {
        arrow.style.display = 'block';
        if (side === 'left' || side === 'right') { var ay = Math.max(18, Math.min(ch - 32, r.top + r.height / 2 - y - 7)); arrow.style.cssText = 'top:' + ay + 'px;' + side + ':-7px'; }
        else { var ax = Math.max(18, Math.min(cw - 32, r.left + r.width / 2 - x - 7)); arrow.style.cssText = 'left:' + ax + 'px;' + side + ':-7px'; }
      }
    }
    place();
    stopTimer(); timer = setInterval(place, 250);
  }
  /* CEO işıqlanan elementi özü klikləyəndə: nəticə görünsün, sonra irəli */
  document.addEventListener('click', function (e) {
    var s = S[cur]; if (!st.on || !s || !s.act || advancing || !layer.querySelector('.tr-card')) return;
    var el = find(elOf(s)) || target;
    if (el && (el === e.target || el.contains(e.target))) { advancing = true; setTimeout(next, 900); }
  }, true);
  window.addEventListener('keydown', function (e) { if (st.on && e.key === 'Escape') stop(); });

  /* ---------- giriş və son ekran ---------- */
  function welcome() {
    clearUI(); lensOff(); document.documentElement.classList.add('tour-on');
    var cont = st.i > 0 && (st.done || []).length < CH.length;
    var full = E('div', 'tr-full'), inn = E('div', 'tr-in');
    var items = CH.map(function (c, k) {
      var ok = (st.done || []).indexOf(k) >= 0;
      return '<button type="button" class="tr-it" data-ch="' + k + '"><span class="n' + (ok ? ' ok' : '') + '">' + (ok ? '✓' : (k + 1)) + '</span><span><b>' + esc(c.t) + '</b><span>' + esc(c.d) + '</span></span></button>';
    }).join('');
    inn.innerHTML = '<div class="tr-logo" aria-hidden="true">M</div>' +
      '<div><h1>MetroM</h1><div class="sub">Bakı Metropoliteni üçün daxili rəqəmsal platforma · vizyon demosu</div></div>' +
      '<div>Bu bələdçi platformanı ' + CH.length + ' qısa hekayə ilə göstərir: əvvəl sizin paneliniz, sonra əməkdaşların ekranları.</div>' +
      '<div class="tr-how"><b style="font-weight:600">Necə işləyir</b><span>Yuxarıdakı zolaq həmişə kimin ekranında olduğunuzu göstərir: göy zolaq sizin paneliniz, yaşıl zolaq və çərçivə əməkdaşın ekranıdır.</span><span>Ekranda lazım olan yer işıqlanır, izah yanındakı kartdadır.</span><span>Bəzi addımlarda düyməni özünüz seçirsiniz və nəticəni başqa rolun ekranında görürsünüz.</span></div>' +
      '<div class="sub">Təxminən ' + CH.reduce(function (a, c) { return a + c.min; }, 0) + ' dəqiqə · istənilən an dayandırıb sərbəst baxa bilərsiniz</div>' +
      '<div class="tr-list">' + items + '</div>' +
      (cont ? '<button type="button" class="tr-go" data-a="cont">Davam et · hekayə ' + (S[st.i].c + 1) + ' ›</button><button type="button" class="tr-go2" data-a="go">Yenidən başla</button>'
        : '<button type="button" class="tr-go" data-a="go">Bələdçi ilə başla ›</button>') +
      '<button type="button" class="tr-go2" data-a="free">Özüm baxacam</button>' +
      '<div class="tr-foot">Bütün ad və rəqəmlər nümunədir. Məlumat yalnız bu brauzerdə qalır, heç yerə göndərilmir. Hazırlayan: Ceyhun Məmmədov.</div>';
    inn.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-ch')) { full.remove(); startChapter(+b.getAttribute('data-ch')); return; }
      var a = b.getAttribute('data-a');
      full.remove();
      if (a === 'go') { st.done = []; save(st); startChapter(0); }
      else if (a === 'cont') { var c = S[st.i].c; if (st.i === FIRST[c]) startChapter(c); else { cur = st.i - 1; lastAs = null; enter(st.i); } }
      else stop();
    };
    full.appendChild(inn); layer.appendChild(full);
  }
  function finale() {
    clearUI(); lensOff(); document.documentElement.classList.add('tour-on');
    st.on = false; st.i = 0; save(st);
    var full = E('div', 'tr-full'), inn = E('div', 'tr-in');
    inn.innerHTML = '<div class="tr-logo" aria-hidden="true">M</div>' +
      '<h1>Bu bir platformadır</h1>' +
      '<div class="tr-list">' +
      '<div class="tr-it"><span class="n ok">1</span><span><b>15 rol, bir sistem</b><span>Hər peşə öz işini görür, ümumi xidmətlər hamıda eynidir. Yeni peşə əlavə etmək bir sətirdir.</span></span></div>' +
      '<div class="tr-it"><span class="n ok">2</span><span><b>Fakt bir dəfə yazılır</b><span>İşçinin telefonundan İdarə Heyətinə qədər hamı eyni məlumatı görür, eyni anda.</span></span></div>' +
      '<div class="tr-it"><span class="n ok">3</span><span><b>Mərhələli başlanğıc</b><span>Əvvəl Excel şablonları ilə işləyir, sonra mövcud sistemlər qoşulur. Məlumat Metropolitenin öz serverlərində qalır.</span></span></div>' +
      '<div class="tr-it"><span class="n ok">4</span><span><b>Növbəti addım</b><span>Bir stansiya və bir avtobus parkında pilot.</span></span></div>' +
      '</div>' +
      '<div class="sub">Suallar üçün: Ceyhun Məmmədov</div>' +
      '<button type="button" class="tr-go" data-a="free">Sərbəst baxın ›</button>' +
      '<button type="button" class="tr-go2" data-a="again">Hekayələri yenidən seçin</button>' +
      '<div class="tr-foot">Vizyon demosu. Bütün ad və rəqəmlər nümunədir.</div>';
    inn.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a');
      full.remove();
      if (a === 'again') welcome();
      else { stop(); if (D() && D().reset) D().reset(); A().go(phone() ? 'Telefon' : ''); }
    };
    full.appendChild(inn); layer.appendChild(full);
  }

  function boot() {
    if (!A()) { setTimeout(boot, 100); return; }
    if (urlOn) welcome();                 /* link açılanda həmişə əvvəl giriş ekranı */
    else if (st.on) { cur = Math.max(0, (st.i || 0) - 1); lastAs = null; enter(st.i || 0); }
    else showPill();
  }
  boot();
})();
