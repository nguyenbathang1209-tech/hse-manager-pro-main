import { z } from "zod";
import { managerProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { documents } from "../../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { storagePut, storageGet } from "../storage";

export const documentsRouter = router({
  /**
   * Create document with file upload
   */
  create: managerProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        category: z.string().min(1),
        version: z.string().default("1.0"),
        effectiveDate: z.date(),
        expiryDate: z.date().optional(),
        fileData: z.string(), // base64 encoded file
        fileName: z.string(),
        mimeType: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const code = `DOC-${Date.now()}`;
        
        // Upload file to S3
        const fileBuffer = Buffer.from(input.fileData, "base64");
        const { url: fileUrl } = await storagePut(
          `documents/${code}/${input.fileName}`,
          fileBuffer,
          input.mimeType
        );

        // Create document record
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const result = await db.insert(documents).values({
          code,
          name: input.name,
          description: input.description,
          category: input.category,
          version: input.version,
          fileUrl,
          fileName: input.fileName,
          fileSize: fileBuffer.length,
          mimeType: input.mimeType,
          effectiveDate: input.effectiveDate,
          expiryDate: input.expiryDate,
          uploadedBy: ctx.user.id,
          status: "active",
        });

        return {
          success: true,
          code,
          message: "Document uploaded successfully",
        };
      } catch (error) {
        console.error("[Documents] Create error:", error);
        return {
          success: false,
          error: "Failed to upload document",
        };
      }
    }),

  /**
   * Get all documents with filtering
   */
  list: protectedProcedure
    .input(
      z.object({
        category: z.string().optional(),
        status: z.enum(["draft", "active", "archived", "expired"]).optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const conditions: any[] = [];
        if (input.category) conditions.push(eq(documents.category, input.category));
        if (input.status) conditions.push(eq(documents.status, input.status));

        let query: any = db.select().from(documents);
        if (conditions.length > 0) {
          query = query.where(and(...conditions));
        }

        const docs = await query
          .orderBy(desc(documents.createdAt))
          .limit(input.limit)
          .offset(input.offset) as any;

        return {
          success: true,
          data: docs,
          count: docs.length,
        };
      } catch (error) {
        console.error("[Documents] List error:", error);
        return {
          success: false,
          data: [],
          error: "Failed to fetch documents",
        };
      }
    }),

  /**
   * Get document by ID
   */
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const doc = await db
          .select()
          .from(documents)
          .where(eq(documents.id, input.id))
          .limit(1);

        if (!doc.length) {
          return {
            success: false,
            error: "Document not found",
          };
        }

        return {
          success: true,
          data: doc[0],
        };
      } catch (error) {
        console.error("[Documents] GetById error:", error);
        return {
          success: false,
          error: "Failed to fetch document",
        };
      }
    }),

  /**
   * Update document
   */
  update: managerProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        version: z.string().optional(),
        status: z.enum(["draft", "active", "archived", "expired"]).optional(),
        expiryDate: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const updates: Record<string, any> = {};

        if (input.name) updates.name = input.name;
        if (input.description) updates.description = input.description;
        if (input.version) updates.version = input.version;
        if (input.status) updates.status = input.status;
        if (input.expiryDate) updates.expiryDate = input.expiryDate;

        await db.update(documents).set(updates).where(eq(documents.id, input.id));

        return {
          success: true,
          message: "Document updated successfully",
        };
      } catch (error) {
        console.error("[Documents] Update error:", error);
        return {
          success: false,
          error: "Failed to update document",
        };
      }
    }),

  /**
   * Delete document
   */
  delete: managerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        await db.delete(documents).where(eq(documents.id, input.id));

        return {
          success: true,
          message: "Document deleted successfully",
        };
      } catch (error) {
        console.error("[Documents] Delete error:", error);
        return {
          success: false,
          error: "Failed to delete document",
        };
      }
    }),

  /**
   * Get download URL for document
   */
  getDownloadUrl: protectedProcedure
    .input(z.object({ id: z.number(), expiresIn: z.number().default(3600) }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const doc = await db
          .select()
          .from(documents)
          .where(eq(documents.id, input.id))
          .limit(1);

        if (!doc.length) {
          return {
            success: false,
            error: "Document not found",
          };
        }

        // Get presigned URL from S3
        const { url } = await storageGet(doc[0].fileUrl);

        return {
          success: true,
          url,
          fileName: doc[0].fileName,
        };
      } catch (error) {
        console.error("[Documents] GetDownloadUrl error:", error);
        return {
          success: false,
          error: "Failed to generate download URL",
        };
      }
    }),

  /**
   * Get document categories
   */
  getCategories: protectedProcedure.query(async () => {
    try {
      const categories = [
        "SOP",
        "Policy",
        "Procedure",
        "Work Instruction",
        "Form",
        "Report",
        "Checklist",
        "Other",
      ];

      return {
        success: true,
        data: categories,
      };
    } catch (error) {
      console.error("[Documents] GetCategories error:", error);
      return {
        success: false,
        data: [],
      };
    }
  }),
});
