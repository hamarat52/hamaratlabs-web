// Perde ilk ekranının çizimleri (taslak: docs/taslak/sesver-marka-v2/1/index.html, Yusuf onayı 2026-12-05).
// Tasvirler oyma deri: boyalı parçalar + mafsal pimleri. Hareket perdeKare.js'te (SVG öznitelikleri, kare kare).

// Ortak tanımlar: oyma delik deseni ve tasarlanan sesin boya kesiti (id'ler sayfada tek, svp- önekli).
export function PerdeTanimlar() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {/* Deriye oyulmuş delik deseni: perdenin ışığı geçer. */}
        <pattern id="svp-oyma" width="5.2" height="5.2" patternUnits="userSpaceOnUse">
          <circle cx="2.6" cy="2.6" r="1.05" fill="#f8e1a0" />
        </pattern>
        <pattern id="svp-oyma-iri" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.7" fill="#f8e1a0" />
        </pattern>
        {/* Tasarlanan ses: ham deri; konuşurken boya aşağıdan yukarı işler (perdeKare rect y'yi sürer). */}
        <clipPath id="svp-boya-klip" clipPathUnits="userSpaceOnUse">
          <rect className="boya-perde" x="-10" y="300" width="120" height="320" />
        </clipPath>
      </defs>
    </svg>
  );
}

// Belgesel Anlatıcı: uzun paltolu, fötr şapkalı, koltuğunda dürülmüş harita; sağa bakar.
function Belgesel() {
  return (
    <svg viewBox="21 25 76 273" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <g className="t-govde" data-pivot="50 296">
        <path className="koyu" d="M40 258 L38 289 L48 289 L50 262 L54 262 L56 289 L66 289 L63 258 Z" />
        <path className="koyu" d="M33 287 L49 287 L49 294 L31 294 Z M55 287 L72 287 L74 294 L55 294 Z" />
        <path className="deri" d="M37 99 C46 93 60 93 67 99 C71 140 73 200 75 262 L29 262 C30 200 33 140 37 99 Z" />
        <path className="oy" d="M32.4 234 L72.6 234 L73 247 L32 247 Z" />
        <path className="ikinci ince" d="M32 228 L73 228 L73.1 232 L31.9 232 Z M31.8 249 L73.2 249 L73.4 253 L31.6 253 Z" />
        <g className="delik">
          <circle cx="62.5" cy="114" r="1.5" /><circle cx="63.5" cy="126" r="1.5" /><circle cx="64.5" cy="138" r="1.5" />
          <circle cx="65.3" cy="150" r="1.5" /><circle cx="66" cy="162" r="1.5" /><circle cx="66.7" cy="174" r="1.5" />
          <circle cx="67.3" cy="186" r="1.5" /><circle cx="67.9" cy="198" r="1.5" /><circle cx="68.5" cy="210" r="1.5" />
          <circle cx="69" cy="222" r="1.5" />
        </g>
        <path className="hilal" d="M42 156 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z M42 182 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z" />
        <path className="ikinci" d="M38 97 C46 105 59 105 66 97 L68 106 C58 113 46 113 36 106 Z" />
        <path className="deri" d="M46 84 L57 85 L56 99 L45 99 Z" />
        <path className="deri" d="M40 55 C37 63 38 72 44 79 L50 80 L63 77 L64 74.5 L67.5 73 L66 70.5 L71 68.5 L66.5 61 C66 56 62 53.5 56 53.5 Z" />
        <path className="deri t-cene" data-pivot="50 79" d="M49 79 L63 76.5 L65.5 78 C65.5 82 63 85.5 58 86.5 L51 86.5 C48 85 47 82 49 79 Z" />
        <path className="goz" d="M56.5 62.5 C59 60.6 62.4 61 63.6 62.8 C61.4 64.6 58.6 64.6 56.5 62.5 Z" />
        <circle className="mafsal" cx="50" cy="79" r="1.6" />
        <path className="ikinci" d="M31 53 C43 48.5 63 48.5 76 53 L75 58 C62 54 44 54 32 58 Z" />
        <path className="deri" d="M38 53 C37 40 42 31.5 54 31.5 C66 31.5 70 40 69 52 Z" />
        <path className="oy" d="M38.4 45 L69.4 45 L69.2 50.5 L38.2 50.5 Z" />
        <g className="t-kol" data-pivot="60 104" data-sinir="-5 3">
          <path className="deri" d="M56 100 L65 102 L68 140 L60 142 Z" />
          <path className="ikinci" d="M70 107 L86 101.5 L90 112.5 L74 118 Z" />
          <path className="cizgi" d="M73 111 L88 106 M75 115.5 L89.5 110.5" />
          <path className="deri" d="M60 137 L68 139 L81 121 L75 116 Z" />
          <circle className="deri" cx="78" cy="118" r="4.5" />
          <circle className="mafsal" cx="60" cy="104" r="2.2" /><circle className="mafsal" cx="64" cy="139" r="1.7" />
        </g>
      </g>
    </svg>
  );
}

// Heyecanlı Sunucu: adım atar, perçemi dik, mikrofonu ağzında; sağa bakar.
function Heyecanli() {
  return (
    <svg viewBox="16 25 76 273" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <g className="t-govde" data-pivot="50 296">
        <path className="ikinci" d="M41 172 L31 289 L43 289 L52 206 L58 289 L70 287 L63 172 Z" />
        <path className="koyu" d="M26 287 L43 287 L43 294 L24 294 Z M58 286 L74 284 L77 292 L59 294 Z" />
        <path className="deri" d="M40 102 L47 104 L37 150 L31 147 Z" />
        <circle className="deri" cx="33" cy="151" r="4.2" />
        <path className="deri" d="M36 97 C45 91 59 91 67 97 C69 120 69 150 67 176 L37 176 C35 150 34 120 36 97 Z" />
        <path className="ikinci" d="M49 95 L58 95 L53.5 130 Z" />
        <path className="oy" d="M38.6 140 L66.6 140 L66.8 160 L38.3 160 Z" />
        <path className="koyu" d="M37 164 L67 164 L67 174 L37 174 Z" />
        <g className="delik">
          <circle cx="44" cy="110" r="1.5" /><circle cx="44" cy="121" r="1.5" /><circle cx="44" cy="132" r="1.5" />
          <circle cx="62" cy="110" r="1.5" /><circle cx="62" cy="121" r="1.5" /><circle cx="62" cy="132" r="1.5" />
        </g>
        <g transform="translate(0 -2)">
          <path className="deri" d="M46 84 L57 85 L56 99 L45 99 Z" />
          <path className="deri" d="M40 55 C37 63 38 72 44 79 L50 80 L63 77 L64 74.5 L67.5 73 L66 70.5 L71 68.5 L66.5 61 C66 56 62 53.5 56 53.5 Z" />
          <path className="deri t-cene" data-pivot="50 79" d="M49 79 L63 76.5 L65.5 78 C65.5 82 63 85.5 58 86.5 L51 86.5 C48 85 47 82 49 79 Z" />
          <path className="goz" d="M56.5 62.5 C59 60.6 62.4 61 63.6 62.8 C61.4 64.6 58.6 64.6 56.5 62.5 Z" />
          <circle className="mafsal" cx="50" cy="79" r="1.6" />
          <path className="koyu" d="M39 60 C33 44 44 30 60 33 C69 35 74 41 72 50 C66 44 55 45 47 52 C44 55 42 58 41 62 Z" />
        </g>
        <g className="t-kol" data-pivot="60 102" data-sinir="-7 3">
          <path className="deri" d="M57 99 L64 97 L80 115 L73 121 Z" />
          <path className="deri" d="M73 119 L80 114 L86 88 L79 86 Z" />
          <circle className="deri" cx="82" cy="86" r="4.5" />
          <path className="cubuk" d="M82 83 L80.5 77" />
          <circle className="mik" cx="80" cy="72" r="5.2" />
          <path className="mik-ag" d="M75.6 70.5 L84.4 70.5 M75.4 73.5 L84.6 73.5" />
          <circle className="mafsal" cx="60" cy="102" r="2.2" /><circle className="mafsal" cx="76.5" cy="117.5" r="1.7" />
        </g>
      </g>
    </svg>
  );
}

// Yaşlı Masalcı: başlıklı uzun pelerin (cinsiyeti öne çıkmaz), hafif eğik, asaya dayanır; sola bakar.
function Masalci() {
  return (
    <svg viewBox="4 25 76 273" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <g transform="translate(100 0) scale(-1 1)">
        <g className="t-govde" data-pivot="50 296">
          <path className="koyu" d="M34 287 L50 287 L50 294 L32 294 Z M54 287 L70 287 L72 294 L54 294 Z" />
          <path className="deri" d="M36 96 C46 90 60 92 67 100 C73 140 77 210 79 288 L27 288 C28 210 30 150 36 96 Z" />
          <path className="ikinci" d="M27.6 266 L78.4 266 L79 288 L27 288 Z" />
          <path className="oy" d="M28.4 271 L77.6 271 L78 283 L28 283 Z" />
          <path className="oy-iri" d="M39 122 C37 160 36 200 35 250 L43 250 C44 200 45 160 47 123 Z" />
          <path className="hilal" d="M56 140 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z M57 168 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z M58 196 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z" />
          <g transform="translate(2 7)">
            <path className="deri" d="M40 55 C37 63 38 72 44 79 L50 80 L63 77 L64 74.5 L67.5 73 L66 70.5 L71 68.5 L66.5 61 C66 56 62 53.5 56 53.5 Z" />
            <path className="deri t-cene" data-pivot="50 79" d="M49 79 L63 76.5 L65.5 78 C65.5 82 63 85.5 58 86.5 L51 86.5 C48 85 47 82 49 79 Z" />
            <path className="goz" d="M57 63.5 C59.4 62.2 62.4 62.4 63.6 63.6 C61.6 65 59 65 57 63.5 Z" />
            <path className="cizgi" d="M60 59.5 C61.5 58.8 63.5 59 64.5 60" />
            <circle className="mafsal" cx="50" cy="79" r="1.6" />
          </g>
          <path className="deri" d="M33 100 C27 72 35 45 56 43 C68 42 75 50 74 62 L69 63 C67 58 62 56 57 56 L47 58 C43 64 43 74 46 84 L52 98 Z" />
          <path className="oy" d="M36 92 C33 76 37 60 48 53 L50 57 C42 63 39 76 41 90 Z" />
          <g className="t-kol" data-pivot="60 108" data-sinir="-1.5 1.5">
            <path className="cubuk asa" d="M86 116 L87.5 292" />
            <path className="deri" d="M56 104 L64 106 L72 138 L64 141 Z" />
            <path className="deri" d="M64 136 L72 135 L84 143 L79 149 Z" />
            <circle className="deri" cx="84" cy="144" r="4.5" />
            <circle className="mafsal" cx="60" cy="108" r="2.2" /><circle className="mafsal" cx="68" cy="137.5" r="1.7" />
          </g>
        </g>
      </g>
    </svg>
  );
}

// Tasarlanan ses (genç kadın): perdecinin yeni oyduğu tasvir. Dinlenmede ham deri ve kesim izi;
// konuşurken boya aşağıdan yukarı işler. Sola bakar.
// Şekil bir kez tanımlanıp <use> ile iki kez çizilir; <use> klonlarına ".svp .x" gibi ata seçicili CSS kuralları
// uymaz, bu yüzden defs içindeki sabit renkler öznitelik olarak yazılı (renk değişkenleri --r1..3 use'tan miras).
function Tasarim() {
  return (
    <svg viewBox="8 25 76 273" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <defs>
        <g id="svp-sekil-tasarim">
          <path style={{ fill: 'var(--r3)' }} d="M34 287 L50 287 L50 294 L32 294 Z M54 287 L70 287 L72 294 L54 294 Z" />
          <path style={{ fill: 'var(--r2)' }} d="M37 60 C35 46 44 37 56 38 C66 39 71 47 69 56 L61 55 C53 55 47 60 47 72 C47 88 45 102 41 114 L33 110 C37 96 37 80 37 60 Z" />
          <path style={{ fill: 'var(--r1)' }} d="M40 95 C48 89 59 89 66 95 C70 140 75 210 79 288 L29 288 C32 210 36 140 40 95 Z" />
          <path fill="url(#svp-oyma)" d="M30.6 262 L77.6 262 L78.2 276 L30.2 276 Z" />
          <path fill="#f8e1a0" d="M47 130 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z M46 160 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z M45 190 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z M44 220 a6 6 0 1 0 10 0 a5 5 0 1 1 -10 0 Z" />
          <path style={{ fill: 'var(--r1)' }} d="M46 84 L57 85 L56 97 L45 97 Z" />
          <path style={{ fill: 'var(--r1)' }} d="M40 55 C37 63 38 72 44 79 L50 80 L63 77 L64 74.5 L67.5 73 L66 70.5 L71 68.5 L66.5 61 C66 56 62 53.5 56 53.5 Z" />
          <path className="t-cene" data-pivot="50 79" style={{ fill: 'var(--r1)' }} d="M49 79 L63 76.5 L65.5 78 C65.5 82 63 85.5 58 86.5 L51 86.5 C48 85 47 82 49 79 Z" />
          <path fill="#f8e1a0" stroke="#1a0f09" strokeWidth="0.9" d="M56.5 62.5 C59 60.6 62.4 61 63.6 62.8 C61.4 64.6 58.6 64.6 56.5 62.5 Z" />
          <path fill="none" stroke="#1a0f09" strokeWidth="2.4" strokeLinecap="round" d="M41 60 C41 42 64 38 67 53" />
          <ellipse style={{ fill: 'var(--r3)' }} cx="45.5" cy="65" rx="4.5" ry="6.5" />
          <g className="t-kol" data-pivot="60 101" data-sinir="-3 3">
            <path style={{ fill: 'var(--r1)' }} d="M56 99 L64 101 L70 137 L62 139 Z" />
            <path style={{ fill: 'var(--r1)' }} d="M62 135 L70 137 L84 118 L78 112 Z" />
            <circle style={{ fill: 'var(--r1)' }} cx="81" cy="114" r="4.5" />
            <circle fill="#1a0f09" cx="60" cy="101" r="2.2" /><circle fill="#1a0f09" cx="66" cy="136" r="1.7" />
          </g>
        </g>
      </defs>
      <rect className="kesim" x="12.5" y="27" width="67.5" height="269" rx="5" />
      <g transform="translate(100 0) scale(-1 1)">
        <g className="t-govde" data-pivot="50 296">
          <use className="ham" href="#svp-sekil-tasarim" />
          <use className="boya" href="#svp-sekil-tasarim" clipPath="url(#svp-boya-klip)" />
        </g>
      </g>
    </svg>
  );
}

const CIZIM = { belgesel: Belgesel, heyecanli: Heyecanli, masalci: Masalci, tasarim: Tasarim };

export function TasvirCizim({ id }) {
  const Cizim = CIZIM[id];
  return Cizim ? <Cizim /> : null;
}

// Başlıktaki imza işareti: perde üstünde konuşan tasvir başı.
export function Isaret() {
  return (
    <svg className="imza__isaret" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect x="1" y="3" width="38" height="34" rx="3" className="imza__perde" />
      <path
        d="M13 37L13 31C9 28 8 22 10 17C12 11 18 8 23.5 9C28.5 10 30.5 13.5 30.5 17.5L33 21L30.8 21.8L30.8 23.6L29.2 24.2L30.6 25.6C29.8 27.6 28 28.4 25.8 28.4L23.6 28.4L23.6 31C23.6 33.4 25.4 35.4 27.6 37Z"
        className="imza__tasvir"
      />
      <circle cx="25.2" cy="16.2" r="1.4" className="imza__goz" />
    </svg>
  );
}
