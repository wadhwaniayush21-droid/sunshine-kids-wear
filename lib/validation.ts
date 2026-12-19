import { z } from "zod";
import { AVAILABILITY_STATUSES } from "./constants";

const availabilityValues = AVAILABILITY_STATUSES.map((s) => s.value) as [
  "available",
  "low_stock",
  "sold_out",
  "discontinued",
];

export const productSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters.")
      .max(120, "Product name cannot exceed 120 characters."),
    slug: z
      .string()
      .trim()
      .min(2, "Product slug is required.")
      .max(140, "Product slug is too long.")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug can only contain lowercase letters, numbers, and single hyphens."
      ),
    description: z
      .string()
      .trim()
      .min(10, "Please add a short description (at least 10 characters).")
      .max(2500, "Description cannot exceed 2500 characters."),
    category_id: z.string().uuid("Please select a valid category."),
    price: z.coerce
      .number()
      .finite()
      .positive("Price must be greater than 0.")
      .max(500000, "Price seems too high. Please check."),
    original_price: z
      .union([z.coerce.number().finite().positive().max(500000), z.null(), z.literal("")])
      .transform((val) => (val === "" || val === null ? null : val)),
    age_group: z.string().trim().min(2, "Please select an age group.").max(80),
    sizes: z
      .array(z.string().trim().min(1).max(20))
      .min(1, "Please select at least one available size.")
      .max(25),
    stock_quantity: z
      .union([
        z.coerce.number().int().min(0, "Stock cannot be negative.").max(100000),
        z.null(),
        z.literal(""),
      ])
      .transform((val) => (val === "" || val === null ? null : val)),
    availability_status: z.enum(availabilityValues),
    is_featured: z.boolean().default(false),
    is_new_arrival: z.boolean().default(false),
    is_published: z.boolean().default(false),
  })
  .refine(
    (data) =>
      data.original_price === null || data.original_price >= data.price,
    {
      message: "Original price should be equal to or greater than the selling price.",
      path: ["original_price"],
    }
  );

export type ProductFormValues = z.infer<typeof productSchema>;

export const productImageInputSchema = z.object({
  id: z.string().uuid().optional(),
  image_url: z.string().url("Invalid image URL."),
  storage_path: z.string().nullable().optional(),
  alt_text: z.string().max(160).nullable().optional(),
  sort_order: z.number().int().min(0).default(0),
  is_primary: z.boolean().default(false),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});
