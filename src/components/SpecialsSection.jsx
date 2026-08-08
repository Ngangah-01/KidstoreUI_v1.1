// import React from 'react'
import { useEffect, useRef, useState } from 'react';

function useCountdown(hours) {
  const endTime = useRef(Date.now() + hours * 60 * 60 * 1000);
  const [remaining, setRemaining] = useState(endTime.current - Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(Math.max(0, endTime.current - Date.now()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const totalSeconds = Math.floor(remaining / 1000);
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function SpecialCard({ color, title, details, action, time, img }) {
  const background =
    color === 'pink' ? 'bg-[#ffe2dc]' : color === 'green' ? 'bg-[#eceee3]' : 'bg-[#f6e9e0]';

  return (
    <div className={`${background} flex min-h-36 items-stretch justify-between gap-3 rounded-xl p-4`}>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <h2 className="mb-1 text-lg font-bold">{title}</h2>
          <p className="text-sm">{details}</p>
          <p className="mt-4 text-sm font-medium">{action}</p>
        </div>
        {time && (
          <div className="mt-2 w-fit rounded-lg bg-white px-2 py-1 text-sm font-bold text-red-500">
            {time}
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-end">
        <img className="size-24 object-contain sm:size-28" src={img} alt={`${title} image`} />
      </div>
    </div>
  );
}

function SpecialsSection() {
  const timeLeft = useCountdown(5);

  return (
    <div className="mt-4 grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-3">
      <SpecialCard
        color="pink"
        title="Flash Sale"
        details="Limited Time Deals"
        action="Up to 50% off"
        time={timeLeft}
        img="baby-bag.png"
      />
      <SpecialCard
        color="green"
        title="Free Shipping"
        details="To over 20 counties"
        action="Shop Now"
        img="delivery-box.png"
      />
      <SpecialCard
        color="beige"
        title="New Arrivals"
        details="Check out the latest trend"
        action="Shop Now"
        img="baby-shoes2.png"
      />
    </div>
  );
}

export default SpecialsSection;
