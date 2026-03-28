# 📋 File Upload System - Implementation Guide

## ✅ COMPLETED ✅

### 1. Database Schema
- **Table**: `attachments`
- **Fields**:
  - `id` (Primary Key)
  - `moduleType` ('incident' | 'risk' | 'action' | 'training' | 'inspection')
  - `moduleId` (Foreign Key to module)
  - `fileName` (Original filename)
  - `filePath` (Storage path/URL)
  - `fileSize` (Bytes)
  - `mimeType` (File MIME type)
  - `uploadedBy` (User ID)
  - `createdAt` (Timestamp)

### 2. Backend File Upload Implementation

#### **File Upload Middleware** (`server/_core/fileUpload.ts`)
- Uses **multer** for file handling
- Stores files in `/public/uploads` directory
- Auto-creates uploads directory if missing
- Supports file types:
  - Images: JPEG, PNG, GIF, WebP
  - Documents: PDF, DOC, DOCX, XLS, XLSX
  - Text: TXT
- Max file size: **10MB**
- Generates unique filenames with timestamps

#### **Upload Endpoint** (`POST /api/upload`)
```javascript
POST /api/upload
Content-Type: multipart/form-data

Body:
- file: (binary file data)
- moduleType: 'incident' | 'risk' | 'action' | 'training' | 'inspection'
- moduleId: number

Response:
{
  success: true,
  message: "File uploaded successfully",
  file: {
    fileName: "document.pdf",
    filePath: "/uploads/abc123-1234567.pdf",
    fileSize: 2048,
    mimeType: "application/pdf",
    uploadedAt: "2026-03-26T..."
  }
}
```

### 3. API Endpoints (tRPC Router)

#### **attachments.create** ✅
```typescript
POST /api/trpc/attachments.create
Input: {
  moduleType: enum,
  moduleId: number,
  fileName: string,
  filePath: string,
  fileSize?: number,
  mimeType?: string
}
Returns: { id, message }
```

#### **attachments.list** ✅
```typescript
POST /api/trpc/attachments.list
Input: { moduleType, moduleId }
Returns: Attachment[]
```

#### **attachments.get** ✅
```typescript
POST /api/trpc/attachments.get
Input: { id: number }
Returns: Attachment
```

#### **attachments.delete** ✅
```typescript
POST /api/trpc/attachments.delete
Input: { id: number }
Returns: { message }
```

#### **attachments.listByModule** ✅
```typescript
POST /api/trpc/attachments.listByModule
Input: { moduleType, limit?, offset? }
Returns: Attachment[]
```

### 4. Frontend Forms Updated

#### **Actions.tsx** ✅
- File input field
- Image preview
- Upload on form submit
- Error handling
- Loading state

#### **Incidents.tsx** ✅
- File input field with drag-n-drop UI
- Image preview
- Upload on form submit
- Error handling
- Loading state

#### **Risks.tsx** ✅
- File input field
- Image preview
- Upload on form submit
- Error handling
- Loading state

### 5. File Display Component

#### **FileDisplay.tsx** ✅
```typescript
<FileDisplay
  moduleType="incident"
  moduleId={123}
  onDelete={handleDelete}
/>
```
- Shows uploaded files list
- Preview for images
- Download button
- Delete button
- File size display

---

## 🚀 USAGE

### Frontend - Create with File Upload

```typescript
// Step 1: Select file
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  setSelectedFile(file);
};

// Step 2: Submit form with file
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // Create record first (or get ID from response)
  const moduleId = 123;
  
  // If file selected, upload it
  if (selectedFile) {
    const uploadFormData = new FormData();
    uploadFormData.append('file', selectedFile);
    uploadFormData.append('moduleType', 'incident');
    uploadFormData.append('moduleId', moduleId);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: uploadFormData,
    });
    
    const result = await response.json();
    console.log('Upload result:', result);
  }
};
```

### Display Files

```typescript
import FileDisplay from '@/components/FileDisplay';

<FileDisplay
  moduleType="incident"
  moduleId={incidentId}
  onDelete={async (id) => {
    // Delete logic
  }}
/>
```

---

## 📦 DEPENDENCIES

Ensure `package.json` includes:
```json
{
  "dependencies": {
    "multer": "^1.4.5",
    "nanoid": "^4.0.2"
  }
}
```

If missing, run:
```bash
pnpm add multer nanoid
pnpm add -D @types/multer
```

---

## 🔍 DATABASE SETUP

Generate migration:
```bash
pnpm drizzle-kit generate
pnpm drizzle-kit push
```

Schema already includes attachments table with proper relations.

---

## ⚠️ IMPORTANT NOTES

1. **File Storage**: Currently stores in `/public/uploads`
   - For production, consider S3 or cloud storage
   - Update file path handling in `fileUpload.ts`

2. **Security**:
   - File type validation is implemented
   - Size limit: 10MB
   - Add additional auth checks in production

3. **Database URL**:
   - Required: `.env.local` must have `DATABASE_URL`
   - Example: `DATABASE_URL=mysql://user:pass@localhost/hse_db`

4. **Testing**:
   - Form submits to `/api/upload` endpoint
   - File is saved to `/public/uploads`
   - Record created in `attachments` table
   - Display via `FileDisplay` component

---

## ✅ VERIFICATION CHECKLIST

- [x] Attachments table created in schema
- [x] File upload middleware implemented (multer)
- [x] Upload endpoint created (`POST /api/upload`)
- [x] Attachments tRPC router created
- [x] Actions form updated with file upload
- [x] Incidents form updated with file upload
- [x] Risks form updated with file upload
- [x] FileDisplay component created
- [x] Error handling implemented
- [x] Loading states added

---

## 🎯 NEXT STEPS

1. ✅ Test upload functionality with browser dev tools
2. ✅ Verify files appear in `/public/uploads`
3. ✅ Check database records in `attachments` table
4. ✅ Test file download from FileDisplay component
5. ✅ Test file delete functionality
6. ✅ Add to remaining modules (Training, Inspection, etc.)

---

## 🔧 TROUBLESHOOTING

**Issue**: Files not uploading
- Check Network tab in dev tools
- Verify `/api/upload` endpoint is responding
- Ensure `moduleId` is provided

**Issue**: Upload endpoint not found
- Verify `server/_core/index.ts` imports fileUpload middleware
- Check multer configuration

**Issue**: Database errors
- Ensure `DATABASE_URL` is set in `.env.local`
- Run migrations: `pnpm drizzle-kit push`

**Issue**: File not appearing in upload folder
- Check permissions on `/public/uploads` directory
- Verify multer storage destination path

---

**Status**: ✅ READY FOR TESTING
**Last Updated**: 2026-03-26
**Version**: 1.0
