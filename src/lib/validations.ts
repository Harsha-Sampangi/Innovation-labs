import { z } from "zod";

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

// Start project form schema
export const startProjectStep1Schema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  collegeName: z.string().min(2, "College name is required"),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[+]?[\d\s-]{10,15}$/, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address"),
});

export const startProjectStep2Schema = z.object({
  category: z.string().min(1, "Please select a project category"),
  customCategory: z.string().optional(),
  projectType: z.enum(["mini_project", "major_project", "hackathon_project", "custom_solution"], {
    message: "Please select a project type",
  }),
  description: z.string().optional(),
});

export const startProjectFullSchema = startProjectStep1Schema.merge(startProjectStep2Schema);

// Contact form schema
export const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(3, "Subject must be at least 3 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

// Profile update schema
export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
  college: z.string().optional(),
  bio: z.string().max(500, "Bio must be under 500 characters").optional(),
});

// Quotation schema
export const quotationSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  amount: z.number().positive("Amount must be positive"),
  breakdown: z.array(z.object({
    item: z.string().min(1, "Item description required"),
    amount: z.number().positive("Amount must be positive"),
  })).optional(),
  notes: z.string().optional(),
  validUntil: z.string().optional(),
});

// Payment schema
export const paymentSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  amount: z.number().positive("Amount must be positive"),
  paymentType: z.enum(["advance", "final", "milestone", "other"]),
  notes: z.string().optional(),
  paidAt: z.string().optional(),
});

// Message schema
export const messageSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  message: z.string().min(1, "Message cannot be empty"),
});

// Type exports
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type StartProjectStep1Data = z.infer<typeof startProjectStep1Schema>;
export type StartProjectStep2Data = z.infer<typeof startProjectStep2Schema>;
export type StartProjectFormData = z.infer<typeof startProjectFullSchema>;
export type ContactFormData = z.infer<typeof contactSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type QuotationFormData = z.infer<typeof quotationSchema>;
export type PaymentFormData = z.infer<typeof paymentSchema>;
export type MessageFormData = z.infer<typeof messageSchema>;
