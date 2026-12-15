import * as z from "zod";

// Step 13: Zod schemas guaranteeing typed, database-ready JSON outputs

export const invoiceExtractionSchema = z.object({
  supplierName: z.string().describe("Name of the wholesale supplier, e.g. Selkirk Sports or Joola USA"),
  invoiceNumber: z.string().describe("Invoice or PO reference number"),
  invoiceDate: z.string().describe("Date of invoice"),
  lineItems: z.array(
    z.object({
      sku: z.string().describe("Product SKU code"),
      name: z.string().describe("Full product name"),
      category: z.enum([
        "PADDLE",
        "BALLS",
        "APPAREL",
        "FOOTWEAR",
        "ACCESSORY",
        "BEVERAGE_SNACK",
      ]),
      quantity: z.number().int().positive().describe("Units shipped"),
      costPrice: z.number().positive().describe("Wholesale unit cost"),
      suggestedRetailPrice: z.number().positive().describe("MSRP / Suggested retail price"),
    })
  ),
  totalInvoiceAmount: z.number().positive(),
});

export type InvoiceExtraction = z.infer<typeof invoiceExtractionSchema>;

export const bookingIntentSchema = z.object({
  playerName: z.string(),
  courtPreference: z.enum(["INDOOR", "OUTDOOR", "ANY"]),
  preferredDate: z.string(),
  preferredTimeSlot: z.string(),
  durationHours: z.number().min(1).max(3),
  includePaddleRental: z.boolean(),
  notes: z.string().optional(),
});

export type BookingIntent = z.infer<typeof bookingIntentSchema>;

export const tableSummarySchema = z.object({
  title: z.string(),
  keyMetrics: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
      status: z.enum(["positive", "neutral", "warning"]),
    })
  ),
  keyTakeaways: z.array(z.string()),
  anomaliesDetected: z.array(z.string()),
  recommendedActions: z.array(z.string()),
});

export type TableSummary = z.infer<typeof tableSummarySchema>;
