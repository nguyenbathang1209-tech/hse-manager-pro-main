#!/usr/bin/env node

/**
 * Phase 2 Setup Verification Script
 * Checks if all components are properly configured for file upload
 */

const fs = require('fs');
const path = require('path');

const checks = [];

function check(name, condition, message) {
  checks.push({
    name,
    passed: condition,
    message: message || (condition ? '✅' : '❌'),
  });
}

console.log('🔍 Checking Phase 2 Implementation...\n');

// 1. Check database schema
const schemaPath = path.join(__dirname, 'drizzle/schema.ts');
if (fs.existsSync(schemaPath)) {
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  check(
    'Schema: attachments table',
    schema.includes('export const attachments'),
    schema.includes('moduleType') && schema.includes('moduleId')
      ? '✅ Attachments table configured'
      : '❌ Missing attachments fields'
  );
}

// 2. Check file upload middleware
const fileUploadPath = path.join(__dirname, 'server/_core/fileUpload.ts');
check('Backend: Upload middleware', fs.existsSync(fileUploadPath), 
  fs.existsSync(fileUploadPath) ? '✅ fileUpload.ts exists' : '❌ Missing fileUpload.ts'
);

// 3. Check attachments router
const attachmentsRouterPath = path.join(__dirname, 'server/routers/attachments.ts');
check('Backend: Attachments router', fs.existsSync(attachmentsRouterPath),
  fs.existsSync(attachmentsRouterPath) ? '✅ attachments.ts exists' : '❌ Missing attachments.ts'
);

// 4. Check main router includes attachments
const routersPath = path.join(__dirname, 'server/routers.ts');
if (fs.existsSync(routersPath)) {
  const routers = fs.readFileSync(routersPath, 'utf-8');
  check('Backend: Router registration', routers.includes('attachmentsRouter'),
    routers.includes('attachmentsRouter') ? '✅ Registered' : '❌ Not registered'
  );
}

// 5. Check server index has upload endpoint
const serverIndexPath = path.join(__dirname, 'server/_core/index.ts');
if (fs.existsSync(serverIndexPath)) {
  const serverIndex = fs.readFileSync(serverIndexPath, 'utf-8');
  check('Backend: Upload endpoint', serverIndex.includes('/api/upload'),
    serverIndex.includes('/api/upload') ? '✅ /api/upload endpoint added' : '❌ Missing endpoint'
  );
}

// 6. Check frontend forms have file upload
const actionsPath = path.join(__dirname, 'client/src/pages/Actions.tsx');
if (fs.existsSync(actionsPath)) {
  const actions = fs.readFileSync(actionsPath, 'utf-8');
  check('Frontend: Actions form', actions.includes('handleFileChange'),
    actions.includes('Upload') && actions.includes('fetch(\'/api/upload\')')
      ? '✅ File upload implemented'
      : '❌ Missing file upload'
  );
}

const incidentsPath = path.join(__dirname, 'client/src/pages/Incidents.tsx');
if (fs.existsSync(incidentsPath)) {
  const incidents = fs.readFileSync(incidentsPath, 'utf-8');
  check('Frontend: Incidents form', incidents.includes('handleFileChange'),
    incidents.includes('Upload') && incidents.includes('fetch(\'/api/upload\')')
      ? '✅ File upload implemented'
      : '❌ Missing file upload'
  );
}

const risksPath = path.join(__dirname, 'client/src/pages/Risks.tsx');
if (fs.existsSync(risksPath)) {
  const risks = fs.readFileSync(risksPath, 'utf-8');
  check('Frontend: Risks form', risks.includes('handleFileChange'),
    risks.includes('Upload') && risks.includes('fetch(\'/api/upload\')')
      ? '✅ File upload implemented'
      : '❌ Missing file upload'
  );
}

// 7. Check FileDisplay component
const fileDisplayPath = path.join(__dirname, 'client/src/components/FileDisplay.tsx');
check('Frontend: FileDisplay component', fs.existsSync(fileDisplayPath),
  fs.existsSync(fileDisplayPath) ? '✅ Component exists' : '❌ Missing FileDisplay.tsx'
);

// 8. Check documentation
const guideExists = fs.existsSync(path.join(__dirname, 'FILE_UPLOAD_GUIDE.md'));
const summaryExists = fs.existsSync(path.join(__dirname, 'PHASE2_IMPLEMENTATION_SUMMARY.md'));
check('Documentation', guideExists && summaryExists,
  `${guideExists ? '✅' : '❌'} Upload Guide | ${summaryExists ? '✅' : '❌'} Summary`
);

// Print results
console.log('📋 RESULTS:\n');
const passed = checks.filter(c => c.passed).length;
const total = checks.length;

checks.forEach(check => {
  console.log(`${check.passed ? '✅' : '❌'} ${check.name}`);
  console.log(`   ${check.message}\n`);
});

console.log(`\n📊 Score: ${passed}/${total} ✅\n`);

if (passed === total) {
  console.log('🎉 All Phase 2 components verified! Ready for testing.\n');
  process.exit(0);
} else {
  console.log('⚠️  Some components are missing. Please review and fix.\n');
  process.exit(1);
}
