// Sayaç kutluyor: mürekkep çizgileri ve son sıfırın tepesine çıkan kedi.
export async function kur({ masa, sayac, canlandir }) {
  const kedi = new Image();
  kedi.className = 'sayactaki-kedi';
  kedi.alt = '';
  kedi.src = new URL('./sayactaki-kedi.webp', import.meta.url);
  await kedi.decode();

  function susle(kap, resim) {
    const sus = document.createElement('span');
    sus.className = 'kutlama-dekor';
    sus.setAttribute('aria-hidden', 'true');
    sus.innerHTML = `
      <svg class="kutlama-cizgileri" viewBox="0 0 100 98" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17 62q7 5 9 13m5-16 6 9m7-10 1 9" stroke="#9c5c37" stroke-width="2.5"/>
        <path d="M70 24q4 10 12 9-9 3-11 13-2-9-10-12 8-1 9-10zm17 36 3 5 5 2-5 2-2 6-2-6-5-2 5-2z" stroke="#5b723c" stroke-width="2.3" fill="#f3d98a"/>
        <path d="m67 72-3 7m12-2 4 5m-25-2-5 2" stroke="#ad7e4c" stroke-width="2.5"/>
      </svg>`;
    sus.append(resim);
    kap.append(sus);
    return sus;
  }
  const sus = susle(sayac, kedi);
  susle(masa.querySelector('.sayac-son'), kedi.cloneNode());
  const rakam = sayac.firstElementChild;
  const isaret = sus.querySelector('.kutlama-cizgileri');
  const yuruyen = masa.querySelector('.yuruyen');
  return () => {
    // Tezgâhtaki kedi sıçrayıp gider; rakamdaki ancak ondan sonra görünür.
    canlandir(yuruyen, [
      { translate: '0 0', opacity: 1 }, { translate: '0 7px', opacity: 1, offset: .35 },
      { translate: '0 -58px', opacity: 0 }
    ], { duration: 430, easing: 'ease-in' });
    canlandir(rakam, [
      { transform: 'none', offset: 0 }, { transform: 'scale(1.026,.91) translateY(5px)', offset: .09 },
      { transform: 'scale(.975,1.06) translateY(-13px)', offset: .22 },
      { transform: 'scale(1.016,.96) translateY(3px)', offset: .39 },
      { transform: 'translateY(-4px)', offset: .52 }, { transform: 'none', offset: .69 }, { transform: 'none' }
    ], { duration: 1880, easing: 'ease-in-out' });
    canlandir(isaret, [
      { transform: 'translate(-24%,32%) scale(.42)', opacity: 0 },
      { transform: 'translate(2%,-4%) scale(1.18)', opacity: 1, offset: .24 },
      { transform: 'scale(.99)', opacity: .95, offset: .65 }, { transform: 'none', opacity: .65 }
    ], { duration: 1770, delay: 300, easing: 'ease-out', fill: 'backwards' });
    canlandir(kedi, [
      { transform: 'translate(38%,65%) scale(.82)', opacity: 0 },
      { transform: 'translate(5%,2%) rotate(3deg) scale(.98)', opacity: 1, offset: .55 },
      { transform: 'translateY(1px) scale(1.035,.97)', opacity: 1, offset: .75 },
      { transform: 'none', opacity: 1 }
    ], { duration: 1470, delay: 580, easing: 'cubic-bezier(.22,.71,.4,1)', fill: 'backwards' });
  };
}
