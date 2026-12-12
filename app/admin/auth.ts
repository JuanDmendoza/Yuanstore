"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_SESION, DURACION_SESION_S, firmarSesion } from "@/src/lib/sesion";
import { AdminService } from "@/src/services/AdminService";
import { LimiteLoginService } from "@/src/services/LimiteLoginService";

async function ipCliente(): Promise<string> {
  const h = await headers();
  // La pone Cloudflare y el cliente no puede falsificarla (a diferencia de x-forwarded-for).
  return h.get("cf-connecting-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/** Inicia sesión. Pensada para `useActionState`. */
export async function loginAction(
  _estado: { error: string } | null,
  formData: FormData
): Promise<{ error: string }> {
  const ip = await ipCliente();
  const limite = new LimiteLoginService();

  try {
    if (await limite.bloqueada(ip)) {
      return { error: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." };
    }
    const valido = await new AdminService().autenticar(formData.get("usuario"), formData.get("password"));
    if (!valido) {
      await limite.registrarFallo(ip);
      return { error: "Credenciales inválidas." };
    }
    await limite.limpiar(ip);
  } catch (err) {
    console.error(err);
    return { error: "Ocurrió un error inesperado. Intenta de nuevo." };
  }

  (await cookies()).set(COOKIE_SESION, await firmarSesion(String(formData.get("usuario")).trim().toLowerCase()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DURACION_SESION_S,
  });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  (await cookies()).delete(COOKIE_SESION);
  redirect("/");
}
