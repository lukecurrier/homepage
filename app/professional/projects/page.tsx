import WaterWheel, { type WheelItem } from '@/app/components/WaterWheel';


// Put 4:5 portrait images in /public/work/ (or use remote URLs, see note below).
const items: WheelItem[] = [
  { name: 'Sydney Harbor', href: '/projects/images', img: '/images/1.jpeg' },
  { name: 'Grand Canyon', href: '/projects/images', img: '/images/2.jpeg' },
  { name: 'Maine', href: '/projects/images', img: '/images/3.jpeg' },
  { name: 'The Earth Tone\'s Last Concert', href: '/projects/images', img: '/images/4.jpeg' },
  { name: 'Our Driftwood Fort', href: '/projects/images', img: '/images/5.jpeg' },
  { name: 'Distilled Harmony', href: '/projects/images', img: '/images/6.jpeg' },
  { name: 'Skis in Tahoe', href: '/projects/images', img: '/images/7.jpeg' },
  { name: 'Surfing in San Diego', href: '/projects/images', img: '/images/8.jpeg' },
  { name: 'The Rolling Stones at Metlife', href: '/projects/images', img: '/images/9.jpeg' },
  { name: 'The Currier Men', href: '/projects/images', img: '/images/10.jpeg' },
  { name: 'The Pinata at Head Trip', href: '/projects/images', img: '/images/11.jpeg' },
  { name: 'Racing in the Yucatan', href: '/projects/images', img: '/images/12.jpeg' },
];

export default function Page() {
  return <WaterWheel items={items} upright />;
}