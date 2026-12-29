"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
function v(f:FormData,k:string,n:number){const x=f.get(k);return typeof x==="string"?x.trim().slice(0,n):"";}
export async function saveLeader(f:FormData){
 const supabase=await createClient(); const {data:c}=await supabase.auth.getClaims(); const uid=c?.claims.sub;
 if(!uid) redirect("/admin/login");
 const {data:p}=await supabase.from("staff_profiles").select("role,is_active").eq("id",uid).maybeSingle();
 if(!p?.is_active||!["admin","editor"].includes(p.role)) redirect("/admin?error=permission");
 const id=v(f,"id",36), name=v(f,"full_name",140), slug=v(f,"slug",140).toLowerCase(), role=v(f,"role_title",140), bio=v(f,"biography",6000), portrait=v(f,"portrait_path",500), status=v(f,"status",20), order=Number(v(f,"sort_order",8)||0);
 if(!name||!role||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||!["draft","published","archived"].includes(status)||!Number.isInteger(order)||order<0||order>999) redirect("/admin/leadership?error=details");
 const patch={full_name:name,slug,role_title:role,biography:bio||null,portrait_path:portrait||null,status,sort_order:order,published_at:status==="published"?new Date().toISOString():null,updated_by:uid};
 const q=id?supabase.from("leadership_profiles").update(patch).eq("id",id):supabase.from("leadership_profiles").insert({...patch,created_by:uid});
 const {error}=await q; if(error) redirect("/admin/leadership?error=save");
 for(const path of ["/admin/leadership","/about/leadership"]) revalidatePath(path);
 redirect("/admin/leadership?saved=1");
}