"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
function v(f:FormData,k:string,n:number){const x=f.get(k);return typeof x==="string"?x.trim().slice(0,n):"";}
export async function saveMinistry(f:FormData){
 const supabase=await createClient(); const {data:c}=await supabase.auth.getClaims(); const uid=c?.claims.sub;
 if(!uid) redirect("/admin/login");
 const {data:p}=await supabase.from("staff_profiles").select("role,is_active").eq("id",uid).maybeSingle();
 if(!p?.is_active||!["admin","editor"].includes(p.role)) redirect("/admin?error=permission");
 const id=v(f,"id",36), name=v(f,"name",120), slug=v(f,"slug",140).toLowerCase(), summary=v(f,"summary",400), description=v(f,"description",6000), image=v(f,"image_path",500), contact=v(f,"contact_name",120), email=v(f,"contact_email",254), phone=v(f,"contact_phone",40), status=v(f,"status",20), order=Number(v(f,"sort_order",8)||0);
 if(!name||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||!["draft","published","archived"].includes(status)||!Number.isInteger(order)||order<0||order>999) redirect("/admin/ministries?error=details");
 const patch={name,slug,summary:summary||null,description:description||null,image_path:image||null,contact_name:contact||null,contact_email:email||null,contact_phone:phone||null,status,sort_order:order,published_at:status==="published"?new Date().toISOString():null,updated_by:uid};
 const q=id?supabase.from("ministries").update(patch).eq("id",id):supabase.from("ministries").insert({...patch,created_by:uid});
 const {error}=await q; if(error) redirect("/admin/ministries?error=save");
 for(const path of ["/admin/ministries","/ministries","/"]) revalidatePath(path);
 redirect("/admin/ministries?saved=1");
}