import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { attachments } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import path from "path";
import fs from "fs";

/**
 * Attachments router - File management for incidents, risks, actions, training, inspections
 */
export const attachmentsRouter = router({
  /**
   * Create/upload a new attachment
   * Saves file metadata to database
   * File should be uploaded separately to storage (S3, local filesystem, etc.)
   */
  create: protectedProcedure
    .input(
      z.object({
        moduleType: z.enum(["incident", "risk", "action", "training", "inspection"]),
        moduleId: z.number().int().positive(),
        fileName: z.string().min(1).max(255),
        filePath: z.string().min(1), // URL or file path
        fileSize: z.number().int().optional(),
        mimeType: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(attachments).values({
          moduleType: input.moduleType as any,
          moduleId: input.moduleId,
          fileName: input.fileName,
          filePath: input.filePath,
          fileSize: input.fileSize,
          mimeType: input.mimeType,
          uploadedBy: ctx.user.id,
          createdAt: new Date(),
        });

        // Return the created attachment ID
        const attachmentId = result[0];
        console.log(`[Attachments] Created attachment #${attachmentId} for ${input.moduleType} #${input.moduleId}`);

        return {
          id: attachmentId,
          message: "Attachment created successfully",
        };
      } catch (error) {
        console.error("[Attachments.create] Error:", error);
        throw new Error("Failed to create attachment");
      }
    }),

  /**
   * Get all attachments for a specific module
   */
  list: protectedProcedure
    .input(
      z.object({
        moduleType: z.enum(["incident", "risk", "action", "training", "inspection"]),
        moduleId: z.number().int().positive(),
      })
    )
    .query(async ({ input }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const results = await db
          .select()
          .from(attachments)
          .where(
            and(
              eq(attachments.moduleType, input.moduleType as any),
              eq(attachments.moduleId, input.moduleId)
            )
          )
          .orderBy(attachments.createdAt);

        return results;
      } catch (error) {
        console.error("[Attachments.list] Error:", error);
        throw new Error("Failed to list attachments");
      }
    }),

  /**
   * Get a single attachment by ID
   */
  get: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .query(async ({ input }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db
          .select()
          .from(attachments)
          .where(eq(attachments.id, input.id))
          .limit(1);

        if (result.length === 0) {
          throw new Error("Attachment not found");
        }

        return result[0];
      } catch (error) {
        console.error("[Attachments.get] Error:", error);
        throw new Error("Failed to get attachment");
      }
    }),

  /**
   * Delete an attachment
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input, ctx }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Get the attachment first to verify ownership and get file path
        const attachment = await db
          .select()
          .from(attachments)
          .where(eq(attachments.id, input.id))
          .limit(1);

        if (attachment.length === 0) {
          throw new Error("Attachment not found");
        }

        const att = attachment[0];

        // Optional: Verify user permission (can delete own uploads or admin)
        if (att.uploadedBy !== ctx.user.id) {
          throw new Error("Unauthorized: Can only delete your own attachments");
        }

        // Delete database record
        await db.delete(attachments).where(eq(attachments.id, input.id));

        console.log(`[Attachments] Deleted attachment #${input.id} (${att.fileName})`);

        // TODO: Delete actual file from storage (S3, local filesystem, etc.)
        // Example for local filesystem:
        // if (att.filePath.startsWith('/uploads/')) {
        //   const filePath = path.join(process.cwd(), 'public', att.filePath);
        //   if (fs.existsSync(filePath)) {
        //     fs.unlinkSync(filePath);
        //   }
        // }

        return {
          message: "Attachment deleted successfully",
        };
      } catch (error) {
        console.error("[Attachments.delete] Error:", error);
        throw new Error("Failed to delete attachment");
      }
    }),

  /**
   * Get all attachments for a user (admin/reporting)
   */
  listByModule: protectedProcedure
    .input(
      z.object({
        moduleType: z.enum(["incident", "risk", "action", "training", "inspection"]),
        limit: z.number().int().positive().max(1000).default(100),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ input }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const results = await db
          .select()
          .from(attachments)
          .where(eq(attachments.moduleType, input.moduleType as any))
          .orderBy(attachments.createdAt)
          .limit(input.limit)
          .offset(input.offset);

        return results;
      } catch (error) {
        console.error("[Attachments.listByModule] Error:", error);
        throw new Error("Failed to list attachments by module");
      }
    }),
});
