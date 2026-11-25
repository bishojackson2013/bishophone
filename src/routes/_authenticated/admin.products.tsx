import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { categories, formatEGP, getCategory, type Product } from "@/lib/products";
export const Route = createFileRoute("/_authenticated/admin/products")({ component: AdminProducts });

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;
const schema = z.object({
  name: z.string().trim().min(2, "اسم المنتج مطلوب").max(150),
  slug: z.string().trim().regex(/^[a-z0-9-]{2,80}$/, "الرابط: حروف إنجليزية صغيرة وأرقام وشرطات فقط"),
  category: z.string().min(1),
  price: z.number().min(0, "السعر غير صحيح"),
  old_price: z.number().min(0).nullable(),
  stock: z.number().int().min(0, "المخزون غير صحيح"),
  description: z.string().max(3000),
});
type Draft = { id?: string; name: string; slug: string; category: string; price: string; old_price: string; stock: string; description: string; images: string[]; featured: boolean; is_active: boolean };
const empty: Draft = { name: "", slug: "", category: "chargers", price: "", old_price: "", stock: "0", description: "", images: [], featured: false, is_active: true };

function AdminProducts() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-products"], queryFn: async () => {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false }); if (error) throw error; return data; } });
  const [edit, setEdit] = useState<Draft | null>(null);
  const [q, setQ] = useState("");
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-products"] }); qc.invalidateQueries({ queryKey: ["products"] }); };
  const list = (data ?? []).filter((p) => !q || p.name.includes(q));
  const low = (data ?? []).filter((p) => p.stock <= 5).length;

  async function quick(p: Product, patch: Partial<Product>) {
    const { error } = await supabase.from("products").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", p.id);
    if (error) toast.error("تعذر الحفظ"); else refresh();
  }
  async function del(p: Product) {
    if (!confirm(`حذف "${p.name}" نهائياً؟`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) toast.error("تعذر الحذف"); else { toast.success("تم الحذف"); refresh(); }
  }

  if (edit) return <Editor draft={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); refresh(); }} />;
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث..." className="min-w-0 flex-1 rounded-xl border bg-card px-3 py-2 text-sm" />
        <button onClick={() => setEdit({ ...empty })} className="rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">+ منتج جديد</button>
      </div>
      {low > 0 && <div className="rounded-xl bg-accent/30 p-3 text-sm font-bold">⚠️ {low} منتجات مخزونها 5 قطع أو أقل</div>}
      {isLoading ? <p className="text-muted-foreground">جاري التحميل...</p> : list.map((p) => (
        <div key={p.id} className={`flex gap-3 rounded-2xl border bg-card p-3 ${p.is_active ? "" : "opacity-60"}`}>
          {p.images[0] ? <img src={p.images[0]} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" /> : <div className="h-16 w-16 shrink-0 rounded-xl bg-muted" />}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="line-clamp-1 text-sm font-bold">{p.name}</div>
            <div className="text-xs text-muted-foreground">{getCategory(p.category)?.name} • {formatEGP(p.price)} {!p.is_active && "• مخفي"}</div>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className={p.stock <= 5 ? "font-bold text-destructive" : ""}>المخزون:</span>
              <button onClick={() => quick(p, { stock: Math.max(0, p.stock - 1) })} className="rounded border px-2">−</button>
              <span className="font-bold">{p.stock}</span>
              <button onClick={() => quick(p, { stock: p.stock + 1 })} className="rounded border px-2">+</button>
              <button onClick={() => quick(p, { is_active: !p.is_active })} className="rounded bg-secondary px-2 py-0.5">{p.is_active ? "إخفاء" : "إظهار"}</button>
              <button onClick={() => setEdit({ id: p.id, name: p.name, slug: p.slug, category: p.category, price: String(p.price), old_price: p.old_price ? String(p.old_price) : "", stock: String(p.stock), description: p.description, images: p.images, featured: p.featured, is_active: p.is_active })} className="rounded bg-primary px-2 py-0.5 text-primary-foreground">تعديل</button>
              <button onClick={() => del(p)} className="text-destructive">حذف</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Editor({ draft, onClose, onSaved }: { draft: Draft; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState(draft);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setD({ ...d, [k]: e.target.value });

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) { toast.error(`${file.name}: أكبر من 5 ميجا`); continue; }
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
      if (error) { toast.error("تعذر رفع الصورة"); continue; }
      const { data } = await supabase.storage.from("product-images").createSignedUrl(path, TEN_YEARS);
      if (data?.signedUrl) urls.push(data.signedUrl);
    }
    setD((s) => ({ ...s, images: [...s.images, ...urls] }));
    setUploading(false);
  }
  const move = (i: number, dir: -1 | 1) => { const a = [...d.images]; const j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j]!, a[i]!]; setD({ ...d, images: a }); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse({ name: d.name, slug: d.slug, category: d.category, price: Number(d.price), old_price: d.old_price ? Number(d.old_price) : null, stock: Number(d.stock), description: d.description });
    if (!r.success || d.price === "") { toast.error(r.success ? "السعر مطلوب" : r.error.issues[0]!.message); return; }
    if (r.data.old_price !== null && r.data.old_price <= r.data.price) { toast.error("السعر قبل الخصم يجب أن يكون أكبر من السعر الحالي"); return; }
    setBusy(true);
    const row = { ...r.data, images: d.images, featured: d.featured, is_active: d.is_active, updated_at: new Date().toISOString() };
    const { error } = d.id ? await supabase.from("products").update(row).eq("id", d.id) : await supabase.from("products").insert(row);
    setBusy(false);
    if (error) { toast.error(error.code === "23505" ? "الرابط مستخدم لمنتج آخر" : "تعذر الحفظ"); return; }
    toast.success("تم الحفظ"); onSaved();
  }
  const field = "w-full rounded-xl border bg-background px-3 py-2.5";
  return (
    <form onSubmit={save} className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between"><h2 className="text-lg font-black">{d.id ? "تعديل منتج" : "منتج جديد"}</h2><button type="button" onClick={onClose} className="text-sm text-muted-foreground">رجوع</button></div>
      <input className={field} placeholder="اسم المنتج" value={d.name} onChange={set("name")} />
      <input className={field} dir="ltr" placeholder="product-link (مثال: fast-charger-25w)" value={d.slug} onChange={(e) => setD({ ...d, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })} />
      <select className={field} value={d.category} onChange={set("category")}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
      <div className="grid grid-cols-3 gap-2">
        <label className="text-xs">السعر (ج.م)<input className={field} type="number" step="0.01" value={d.price} onChange={set("price")} /></label>
        <label className="text-xs">قبل الخصم<input className={field} type="number" step="0.01" value={d.old_price} onChange={set("old_price")} /></label>
        <label className="text-xs">المخزون<input className={field} type="number" value={d.stock} onChange={set("stock")} /></label>
      </div>
      <textarea className={field} rows={4} placeholder="الوصف" value={d.description} onChange={set("description")} />
      <div className="flex gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={d.is_active} onChange={(e) => setD({ ...d, is_active: e.target.checked })} /> ظاهر في المتجر</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={d.featured} onChange={(e) => setD({ ...d, featured: e.target.checked })} /> منتج مميز</label>
      </div>
      <div>
        <div className="mb-2 text-sm font-bold">الصور (الأولى هي الرئيسية)</div>
        <div className="flex flex-wrap gap-2">
          {d.images.map((src, i) => (
            <div key={src} className="relative h-20 w-20 overflow-hidden rounded-xl border">
              <img src={src} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-foreground/60 text-xs text-background">
                <button type="button" onClick={() => move(i, -1)} className="px-1">→</button>
                <button type="button" onClick={() => setD({ ...d, images: d.images.filter((_, j) => j !== i) })} className="px-1">✕</button>
                <button type="button" onClick={() => move(i, 1)} className="px-1">←</button>
              </div>
            </div>
          ))}
          <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed text-xs text-muted-foreground">
            {uploading ? "..." : "+ صورة"}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
          </label>
        </div>
      </div>
      <button disabled={busy || uploading} className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "جاري الحفظ..." : "حفظ المنتج"}</button>
    </form>
  );
}
