import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_TOKEN });
const DATABASE_ID = process.env.NOTION_DB_ID;

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { nombre, google_maps_url, direccion, telefono, web, categoria, zona } = req.body || {};

    if (!nombre) return res.status(400).json({ error: "Falta 'nombre'" });

    const page = await notion.pages.create({
      parent: { database_id: DATABASE_ID },
      properties: {
        "Nombre": { title: [{ text: { content: nombre } }] },
        "Google Maps URL": google_maps_url ? { url: google_maps_url } : { url: null },
        "Dirección": direccion ? { rich_text: [{ text: { content: direccion } }] } : { rich_text: [] },
        "Teléfono": telefono ? { phone_number: telefono } : { phone_number: null },
        "Web": web ? { url: web } : { url: null },
        "Categoría": categoria ? { select: { name: categoria } } : { select: null },
        "Zona": zona ? { select: { name: zona } } : { select: null },
        "Fecha de alta": { date: { start: new Date().toISOString() } }
      }
    });

    return res.status(200).json({ ok: true, page_id: page.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Error creando página en Notion" });
  }
}
