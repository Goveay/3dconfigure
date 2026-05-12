# Blender → GLB Dışa Aktarma Rehberi (Tayamed Sandalye)

Bu doküman, Blender'den sorunsuz `.glb` export almanızı ve 3D configurator'da 
en iyi render kalitesini elde etmenizi sağlar.

---

## 1. Model Hazırlık Kontrol Listesi

### ✅ Herhangi bir değişiklik uygulamadan önce:

1. **Ctrl+A → All Transforms** (Konum, Rotasyon, Ölçek)
   - Her objeye `Ctrl+A` → Apply All Transforms yapın
   - Bu, konum/rotasyon/ölçek bilgisini sıfırlar

2. **Mirror Modifier (Eğer varsa):**
   - Mirror modifier'ı **apply edin** (`Ctrl+A` yerine Modifier panel → Apply)
   - Apply etmeden export yaparsa, negatif scale ile mesh'ler ters yüz olabilir
   - Apply ettikten sonra **Aynanın her iki tarafını ayrı ayrı kontrol edin**

3. **Normalleri Düzeltin:**
   - Edit Mode → Her mesh'i seçin → **Mesh → Normals → Recalculate Outside** (`Shift+N`)
   - Eğer bazı yüzler ters görünürse: **Mesh → Normals → Flip**

4. **Shade Smooth:**
   - Objeyi seçin → Right-click → **Shade Smooth**
   - Sert kenarlı görünmeyen objelere gereksiz olarak Smooth uygulamayın

5. **N-gon (5+ köşeli yüz) kontrolü:**
   - Edit Mode → Mesh → Face → **Tris to Quads** veya elle bölün
   - N-gon'lar export'te sorun çıkarabilir

---

## 2. Malzeme (Material) Ayarları

1. **Principled BSDF kullanın** (varsayılan, en iyi uyumluluk)
   - Base Color → Renk
   - Roughness → Pürüzsüzlük (0.0 = parlak, 1.0 = mat)
   - Metallic → Metalik (0.0 = non-metal, 1.0 = metal)

2. **Texture dosyaları:**
   - Eğer texture kullanıyorsanız, **Copy** seçeneğiyle `.blend` dosyasına embed edin
   - Ya da texture dosyalarını `public/textures/` klasörüne koyun
   - Format: `.png` veya `.jpg` (PNG önerilir: kayıpsız)

3. **Emissive (Parlaklık):**
   - Eğer parlayan yüzeyler varsa, Emissive Color ve Strength ayarlayın
   - Not: Three.js'te Emissive çok net görünmez, ortam ışığına ihtiyaç duyar

4. **Ek Malzemeler:**
   - Tek mesh birden fazla malzeme kullanıyorsa, her biri **Slot** olarak eklenmeli
   - Material slot isimleri mesh adıyla eşleşmeli

---

## 3. Collekşon ve Görünürlük

1. **Export edilecek tüm parçalar görünür olmalı:**
   - Outliner'da göz ikonuna tıklayarak parçayı görünür yapın
   - Gizli objeler export edilmez

2. **Collekşon ayarı:**
   - `File → Export → glTF 2.0` → **Export glTF** penceresi
   - **Include** kısmında:
     - ☑ Selected Objects (sadece seçili objeler) veya
     - ☑ Visible Objects (görünür objeler)

3. **Empty objeler:**
   - Boş (empty) objeler genelde export edilmez
   - Eğer parent-child ilişkisi kullanıyorsanız, mesh'in kendisinin sahnede olması gerekir

---

## 4. Export Ayarları (Kritik!)

### File → Export → glTF 2.0 (.glb/.gltf)

| Ayar | Değer | Açıklama |
|------|-------|----------|
| **Format** | **glTF Binary (.glb)** | Tek dosya, embed edilmiş |
| **Include** | ☑ YUp axis (Blender Z-up) | Three.js Y-up kullanır, dönüştürme yapılacak |
| **Transform** | ☑ Apply Modifiers | Mirror, Subdivision vb. uygulansın |
| **Transform** | Scale: **1.0** | Varsayılan ölçek |
| **Geometry** | ☑ Apply Modifiers | Modifier'lar kesin olarak uygulanmalı |
| **Geometry** | ☐ Normals | Export normal hesaplar (genelde açık) |
| **Geometry** | ☐ Tangents | Gerekirse açın (normal map varsa) |
| **Geometry** | ☐ Vertex Colors | Vertex renkleri varsa açın |
| **Compression** | ❌ Draco Compression | **KAPATIN** — sorun yaratabilir |
| **Animation** | (gerekiyorsa) | Sabit model için gerekli değil |

### ⚠️ Önemli:
- **Draco Compression'ı KAPATMAYIN** — web'de çözmeyi desteklemeyebilir
- Eğer model çok ağır ise, Draco'yu açabilirsiniz ama test edin

---

## 5. Parça İsimlendirme Kuralı

Configurator parçaları isimlendirmeye göre otomatik kategorilendirir:

| Parça Kategorisi | Blender'de Mesh Adı İçeren |
|---|---|
| Çerçeve (Frame) | `frame`, `body`, `chassis`, `structure`, `tube`, `pipe`, `bar`, `rod`, `metal` |
| Oturma (Seat) | `seat`, `cushion`, `pad`, `sit`, `fabric`, `upholstery` |
| Sırt Desteği (Backrest) | `back`, `backrest`, `support`, `lumbar` |
| Tekerlek (Wheel) | `wheel`, `tire`, `tyre`, `rad` |
| Jant (Rim) | `rim`, `hub`, `spoke`, `felge` |
| Kol Desteği (Armrest) | `arm`, `armrest`, `handle`, `griff` |
| Ayak Desteği (Footrest) | `foot`, `footrest`, `leg`, `pedal`, `fuss` |
| Frenç (Caster) | `caster`, `castor`, `front_wheel`, `small_wheel`, `rolle` |

**Türkçe karakter kullanmayın** (ı, İ, ş, Ş, ç, ğ vb.) — kod küçük harfe çevirir ama Türkçe karakterler sorun çıkarabilir.

---

## 6. Export Sonrası Kontrol

1. `.glb` dosyasını `public/models/` klasörüne koyun
2. Sayfayı açın, tarayıcı konsolunu kontrol edin (`F12 → Console`)
3. Eğer parçalar eksik görünüyorse:
   - Konsolda "Model parts found:" satırını kontrol edin
   - Eğer kategori boşsa → Blender'de mesh adını düzeltin
   - Eğer mesh hiç görünmezse → Normal kontrolü yapın veya DoubleSide ayarını kontrol edin

---

## 7. Render Kalitesi İyileştirme (Blender Tarafı)

1. **Yüzey Kalitesi:**
   - Subdivision Surface modifier → Viewport ve Render seviyelerini artırın (3-4)
   - Smooth shading her mesh'te aktif olmalı

2. **Edge Split:**
   - Sert kenarlı objeler için Edge Split modifier kullanın
   - Bu, siluete sert kenarlar oluşturur

3. **Bevel:**
   - Köşelere hafif bevel (0.5-2mm) ekleyin → daha gerçekçi görünür

4. **Ortam:**
   - World kısmında hafif bir HDRI veya renk arka plan ayarlayın
   - Three.js'de zaten env map ayarlaması yapılıyor

---

## Sorun Giderme

| Sorun | Olası Neden | Çözüm |
|-------|-------------|-------|
| Parça görünmez | Normalleri ters veya malzeme eksik | Normalleri tekrar hesaplayın, DoubleSide kontrol edin |
| Model karışık görünüyor | Mirror modifier apply edilmemiş | Apply edin veya parçaları ayrı export edin |
| Siyah yüzeyler | Emissive çok yüksek veya texture eksik | Emissive'i düşürün, texture yollarını kontrol edin |
| Performans düşük | Çok fazla polygon | Decimate modifier ile düşürün |
| Draco hatası | DRACOLoader hatası | Blender'de Draco compression'ı kapatın |