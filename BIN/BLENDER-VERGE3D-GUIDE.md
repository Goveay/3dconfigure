# Blender → Verge3D Export Rehberi (Tayamed Sandalye)

Verge3D, Three.js üzerine kurulu bir frameworktür ama **parsing, sahne yönetimi ve ışıklandırma** konusunda kendine özgü bir pipeline'a sahiptir. Bu rehber, Three.js kodunu tamamen ortadan kaldırıp Verge3D'e geçmenizi sağlar.

---

## 📁 Proje Dosya Yapısı

```
tayamed3d/
├── tayamed_configurator.html    ← Ana HTML
├── tayamed_configurator.js      ← Uygulama lofik + UI kontrolleri
├── tayamed_configurator.css     ← Arayüz stilleri
├── v3d.js                       ← Verge3D kütüphanesi (starter pack'tan kopyala)
├── visual_logic.js              ← Puzzles/logic (boş tutulabilir)
├── wheelchair.glb               ← Blender'dan export edilen model
├── tayamedlogo.png              ← Logomuz
├── BIN/
│   ├── BLENDER-VERGE3D-GUIDE.md  ← Bu dosya
│   └── BLENDER-EXPORT-GUIDE.md   ← Genel Blender export rehberi
└── (eski Three.js dosyaları — silinebilir)
```

---

## 1. Blender Hazırlık

### 1.1 Model Kontrolü
1. **Her objeyi seçin → Object → Shade Smooth**
2. **Normalleri kontrol edin:** Edit Mode → `Shift+N` → Recalculate Outside
3. **Mirror Modifier'ı kesinlikle Apply edin:**
   - Modifier panel → Mirror → **Apply**
   - Apply etmeden export yaparsanız, negatif scale ile yüzler ters döner
4. **N-gon'ları çözün:** Edit Mode → Face → Triangulate veya elle 4genlere bölün
5. **Türkçe karakter kullanmayın** (ı, ı, ş, ğ vb.) mesh adlarında
6. **Boş (Empty) objeleri kaldırın** — export edilmezler

### 1.2 Malzeme Ayarları
| Parametre | Değer | Açıklama |
|-----------|-------|----------|
| Base Color | Renk | Diffuse/albedo |
| Roughness | 0.0-1.0 | Pürüzsüzlük |
| Metallic | 0.0/1.0 | Metalik olmayan |
| Normal Map | Opsiyonel | Yüzey detayı |

⚠️ Emissive değeri çok yüksek olmayacak.

---

## 2. Verge3D Export Ayarları

**File → Export → glTF 2.0 (.glb/.gltf)**

| Ayar | Değer | Açıklama |
|------|-------|----------|
| **Format** | **glTF Binary (.glb)** | Tek dosya, embed edilmiş |
| **Include** | ☑ Visible Objects | Gizli objeler export edilmez |
| **Transform** | ☑ Apply Modifiers | Mirror, Subsurf vb. uygulanmalı |
| **Transform** | Scale: 1.0 | Varsayılan ölçek |
| **Geometry** | ☑ Apply Modifiers | Modifier'lar kesin olarak uygulanmalı |
| **Geometry** | ☐ Normals | Export normal hesaplar (genelde açık) |
| **Geometry** | ☐ Tangents | Normal map varsa açın |
| **Compression** | ❌ Draco Compression | **KAPATIN** — sorun çıkarabilir |

### ⚠️ Kritik:
- **Draco Compression'ı KAPATIN** — web tarayıcılarında çözmeyi desteklemeyebilir
- Model çok ağır ise Draco deneyebilirsiniz ama mutlaka test edin

---

## 3. Parça İsimlendirme Kuralı

Configurator parçaları **isimlendirmeye göre** otomatik kategorilendirir:

| Parça Kategorisi | Mesh Adında Bulunması Gereken |
|---|---|
| Çerçeve (frame) | `frame`, `body`, `chassis`, `structure`, `tube`, `pipe`, `bar`, `rod`, `metal` |
| Oturma (seat) | `seat`, `cushion`, `pad`, `sit`, `fabric`, `upholstery` |
| Sırt Desteği (backrest) | `back`, `backrest`, `support`, `lumbar` |
| Tekerlek (wheel) | `wheel`, `tire`, `tyre`, `rad` |
| Jant (rim) | `rim`, `hub`, `spoke`, `felge` |
| Kol Desteği (armrest) | `arm`, `armrest`, `handle` |
| Ayak Desteği (footrest) | `foot`, `footrest`, `leg`, `pedal` |
| Frenç (caster) | `caster`, `castor`, `front_wheel`, `small_wheel` |

**Türkçe karakter kullanmayın!** (ı, ş, ğ vb.)

---

## 4. Verge3D ile Kurulum

1. **Verge3D'i kurun:** [https://www.soft8soft.com/verge3d/](https://www.soft8soft.com/verge3d/)
2. **Blender'da App Manager'ı açın:** Verge3D → App Manager
3. **Yeni bir uygulama oluşturun** veya mevcut `tayamed_configurator` klasörünü işaret edin
4. **Modeli export edin:** `wheelchair.glb` → `tayamed3d/` klasörüne koyun
5. **Uygulamayı çalıştırın:** Verge3D App Manager → **Run App**

### Dosya yerleşimi:
```
tayamed3d/
├── tayamed_configurator.html    ← Ana sayfa (bu dosya)
├── tayamed_configurator.js      ← Ana JS
├── tayamed_configurator.css     ← Stil
├── wheelchair.glb               ← Blender export
├── tayamedlogo.png              ← Logo
└── v3d.js                       ← Verge3D kütüphanesi
    └── puzzles/                 ← Puzzles editor dosyaları (opsiyonel)
```

---

## 5. Kontrol Listesi

| # | Kontrol | Durum |
|---|---------|-------|
| 1 | Mirror Modifier uygulanmış | ☐ |
| 2 | Normalleri tekrar hesapla | ☐ |
| 3 | Shade Smooth aktif | ☐ |
| 4 | N-gon'lar çözülmüş | ☐ |
| 5 | Draco Compression kapalı | ☐ |
| 6 | Format: .glb (binary) | ☐ |
| 7 | Mesh adlarında Türkçe karakter yok | ☐ |
| 8 | Gizli objeler export edilmemiş | ☐ |
| 9 | Malzeme: Principled BSDF | ☐ |
| 10 | Model `tayamed3d/wheelchair.glb`'ye kopyalandı | ☐ |

---

## 6. Sorun Giderme

| Sorun | Olası Neden | Çözüm |
|-------|-------------|-------|
| Parça görünmez | Normalleri ters veya malzeme eksik | Normalleri tekrar hesaplayın |
| Model karışık görünüyor | Mirror modifier apply edilmemiş | Apply edin |
| Siyah yüzeyler | Malzeme ayarları eksik | DoubleSide + roughness kontrol edin |
| Performans düşük | Çok fazla polygon | Decimate modifier ile düşürün |
| Draco hatası | DRACOLoader sorunu | Blender'da Draco kapatın |
| Parçalar kategorilendirilmedi | Mesh adı uyumsuz | İsimlendirme kuralına uygun adlandırın |

---

## 7. Tam Render Kalitesi İçin Blender Ayarları

1. **Render Engine:** Cycles veya EEVEE kullanın
2. **Samples:** Render için 128-256, Viewport için 32-64
3. **Denoising:** OpenImageDenoise veya OptiX açın
4. **Ambient Occlusion:** Zayıf etkinleştirin (SSAO)
5. **Subdivision Surface:** 2-3 seviye yeterli
6. **Edge Split:** Sert kenarlar gerekiyorsa ekleyin
7. **Bevel:** Köşelerde 0.5-2mm bevel = gerçekçi görünüm
8. **World:** Hafif HDRI veya tek renk arka plan (Three.js'te zaten var)