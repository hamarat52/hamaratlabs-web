import { lazy, useState } from 'react';

// React.lazy gibi, ama parça önceden indirildiyse (hazirla) yedek göstermeden aynı anda çizer.
// Hangisinin kullanılacağı bileşen kurulurken seçilir ve değişmez; sonraki çizimde tür değişip durum sıfırlanmasın.
export function sayfa(yukle) {
  let Hazir = null;
  const al = () =>
    yukle().then(m => {
      Hazir = m.default;
      return m;
    });
  const Gec = lazy(al);
  function Sayfa(props) {
    const [Bilesen] = useState(() => Hazir || Gec);
    return <Bilesen {...props} />;
  }
  Sayfa.hazirla = al;
  return Sayfa;
}
