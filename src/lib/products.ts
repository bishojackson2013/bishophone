export type Category = { slug: string; name: string; icon: string };
export const categories: Category[] = [
  { slug: "chargers", name: "شواحن", icon: "⚡" },
  { slug: "cables", name: "كابلات", icon: "🔌" },
  { slug: "headphones", name: "سماعات", icon: "🎧" },
  { slug: "cases", name: "جرابات", icon: "📱" },
  { slug: "screen-protectors", name: "اسكرينات حماية", icon: "🛡️" },
  { slug: "accessories", name: "إكسسوارات", icon: "✨" },
];
export type Product = {
  id: string; name: string; category: string; price: number; oldPrice?: number;
  stock: number; featured?: boolean; description: string; images: string[];
};
const u = (id: string) => `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;
const IMG = {
  head1: u("photo-1505740420928-5e560c06d30e"), head2: u("photo-1583394838336-acd977736f90"),
  buds: u("photo-1590658268037-6bf12165a8df"), buds2: u("photo-1606220588913-b3aacb4d2f46"),
  charger: u("photo-1583863788434-e58a36330cf0"), cable: u("photo-1601524909162-ae8725290836"),
  case1: u("photo-1601784551446-20c9e07cdbdb"), case2: u("photo-1541877590-a1b0e0b0e4b1"),
  phone: u("photo-1511707171634-5f897ff02aa9"), watch: u("photo-1523275335684-37898b6baf30"),
  power: u("photo-1609091839311-d5365f9ff1c5"),
};
export const products: Product[] = [
  { id: "fast-charger-25w", name: "شاحن سريع 25 وات USB-C", category: "chargers", price: 450, oldPrice: 550, stock: 24, featured: true, description: "شاحن جداري بقدرة 25 وات يدعم الشحن السريع PD لهواتف أندرويد وآيفون، مع حماية من ارتفاع الحرارة والجهد الزائد.", images: [IMG.charger, IMG.power, IMG.phone] },
  { id: "power-bank-20000", name: "باور بانك 20000 مللي أمبير", category: "chargers", price: 950, stock: 8, featured: true, description: "بطارية متنقلة بسعة كبيرة تكفي لشحن هاتفك حتى 4 مرات، بمنفذين USB ومنفذ Type-C وشاشة رقمية.", images: [IMG.power, IMG.charger] },
  { id: "cable-typec-braided", name: "كابل Type-C مضفر 1.5 متر", category: "cables", price: 180, oldPrice: 220, stock: 60, featured: true, description: "كابل نايلون مضفر عالي التحمل يدعم شحن حتى 60 وات ونقل بيانات سريع.", images: [IMG.cable, IMG.charger] },
  { id: "cable-lightning", name: "كابل لايتنج لآيفون 1 متر", category: "cables", price: 220, stock: 0, description: "كابل لايتنج متوافق مع جميع أجهزة آيفون، يدعم الشحن السريع.", images: [IMG.cable] },
  { id: "wireless-headphones", name: "سماعة رأس لاسلكية بعزل ضوضاء", category: "headphones", price: 1850, oldPrice: 2200, stock: 12, featured: true, description: "سماعة بلوتوث 5.3 بعزل نشط للضوضاء وبطارية تدوم حتى 40 ساعة، مع وسائد أذن مريحة.", images: [IMG.head1, IMG.head2] },
  { id: "earbuds-pro", name: "سماعات إيربودز برو", category: "headphones", price: 1250, stock: 18, featured: true, description: "سماعات أذن لاسلكية بصوت نقي وعلبة شحن مدمجة ومقاومة للعرق.", images: [IMG.buds, IMG.buds2] },
  { id: "silicone-case", name: "جراب سيليكون ناعم", category: "cases", price: 150, stock: 40, featured: true, description: "جراب سيليكون بملمس ناعم يحمي الهاتف من الخدوش والصدمات الخفيفة. متوفر لأغلب الموديلات.", images: [IMG.case1, IMG.phone] },
  { id: "armor-case", name: "جراب مضاد للصدمات", category: "cases", price: 280, oldPrice: 320, stock: 5, description: "جراب بحواف مقواة لحماية قصوى من السقوط مع ظهر شفاف.", images: [IMG.phone, IMG.case1] },
  { id: "glass-protector", name: "اسكرينة زجاج 9H", category: "screen-protectors", price: 120, stock: 100, featured: true, description: "حماية زجاجية بصلابة 9H وشفافية عالية مع طبقة مقاومة لبصمات الأصابع.", images: [IMG.phone] },
  { id: "privacy-protector", name: "اسكرينة خصوصية", category: "screen-protectors", price: 200, stock: 30, description: "تمنع الآخرين من رؤية شاشتك من الجوانب مع الحفاظ على وضوح الرؤية.", images: [IMG.phone] },
  { id: "smart-watch", name: "ساعة ذكية رياضية", category: "accessories", price: 1600, oldPrice: 1900, stock: 7, featured: true, description: "ساعة ذكية لمتابعة النشاط ونبضات القلب والإشعارات، مقاومة للماء.", images: [IMG.watch] },
  { id: "car-holder", name: "حامل موبايل للسيارة مغناطيسي", category: "accessories", price: 250, stock: 22, description: "حامل مغناطيسي قوي يثبت على فتحة التكييف ويدور 360 درجة.", images: [IMG.phone] },
];
export const formatEGP = (n: number) => `${n.toLocaleString("ar-EG")} ج.م`;
export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
