import { supabase } from "@/integrations/supabase/client";
import type { Product, Category, Review } from "@/types";

export interface ProductQuery {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "rating";
  page?: number;
  pageSize?: number;
  featured?: boolean;
}

export interface ProductListResult {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

function mapProduct(row: any): Product {
  return {
    ...row,
    price: Number(row.price),
    discount: Number(row.discount),
    rating: Number(row.rating),
    specifications: row.specifications ?? {},
    images: row.images ?? [],
    category: row.category ?? null,
  } as Product;
}

export async function listProducts(q: ProductQuery = {}): Promise<ProductListResult> {
  const page = Math.max(1, q.page ?? 1);
  const pageSize = Math.max(1, Math.min(60, q.pageSize ?? 12));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("products")
    .select("*, category:categories(*)", { count: "exact" });

  if (q.search) query = query.ilike("title", `%${q.search}%`);
  if (q.featured) query = query.eq("featured", true);
  if (q.minPrice !== undefined) query = query.gte("price", q.minPrice);
  if (q.maxPrice !== undefined) query = query.lte("price", q.maxPrice);

  if (q.category) {
    const { data: cat } = await supabase.from("categories").select("id").eq("slug", q.category).maybeSingle();
    if (cat?.id) query = query.eq("category_id", cat.id);
    else return { items: [], total: 0, page, pageSize };
  }

  switch (q.sort) {
    case "price_asc": query = query.order("price", { ascending: true }); break;
    case "price_desc": query = query.order("price", { ascending: false }); break;
    case "rating": query = query.order("rating", { ascending: false }); break;
    default: query = query.order("created_at", { ascending: false });
  }

  const { data, error, count } = await query.range(from, to);
  if (error) throw error;
  return {
    items: (data ?? []).map(mapProduct),
    total: count ?? 0,
    page,
    pageSize,
  };
}

export async function getProduct(idOrSlug: string): Promise<Product | null> {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}/i.test(idOrSlug);
  const query = supabase.from("products").select("*, category:categories(*)");
  const { data, error } = isUuid
    ? await query.eq("id", idOrSlug).maybeSingle()
    : await query.eq("slug", idOrSlug).maybeSingle();
  if (error) throw error;
  return data ? mapProduct(data) : null;
}

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw error;
  return (data ?? []) as Category[];
}

export async function relatedProducts(product: Product, limit = 4): Promise<Product[]> {
  if (!product.category_id) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(*)")
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map(mapProduct);
}

export async function listReviews(productId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Review[];
}

export async function upsertReview(productId: string, rating: number, comment: string) {
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) throw new Error("Not authenticated");
  const { error } = await supabase.from("reviews").upsert({
    user_id: user.user.id,
    product_id: productId,
    rating,
    comment,
  }, { onConflict: "user_id,product_id" });
  if (error) throw error;
}

export async function createProduct(input: Partial<Product>) {
  const { data, error } = await supabase.from("products").insert({
    slug: input.slug!,
    title: input.title!,
    description: input.description ?? "",
    category_id: input.category_id ?? null,
    brand: input.brand ?? null,
    price: input.price ?? 0,
    discount: input.discount ?? 0,
    stock: input.stock ?? 0,
    rating: input.rating ?? 0,
    images: input.images ?? [],
    specifications: input.specifications ?? {},
    featured: input.featured ?? false,
  }).select("*").single();
  if (error) throw error;
  return data;
}

export async function updateProduct(id: string, input: Partial<Product>) {
  const { error } = await supabase.from("products").update({
    slug: input.slug,
    title: input.title,
    description: input.description,
    category_id: input.category_id,
    brand: input.brand,
    price: input.price,
    discount: input.discount,
    stock: input.stock,
    images: input.images,
    specifications: input.specifications,
    featured: input.featured,
  }).eq("id", id);
  if (error) throw error;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadProductImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("product-images").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  const { data } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365);
  if (!data?.signedUrl) throw new Error("Failed to sign uploaded image URL");
  return data.signedUrl;
}
