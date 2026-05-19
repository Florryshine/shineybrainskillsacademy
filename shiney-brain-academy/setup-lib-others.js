const fs = require('fs');

fs.mkdirSync('lib', { recursive: true });

fs.writeFileSync('lib/cloudinary.js', `import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;

// Upload a video to Cloudinary
// \`file\` can be a local path, remote URL, or base64 data URI
export async function uploadVideo(file, options = {}) {
  const result = await cloudinary.uploader.upload(file, {
    resource_type: 'video',
    folder: 'shiney-brain/videos',
    ...options,
  });
  return result;
}

// Upload an image to Cloudinary
export async function uploadImage(file, options = {}) {
  const result = await cloudinary.uploader.upload(file, {
    resource_type: 'image',
    folder: 'shiney-brain/images',
    ...options,
  });
  return result;
}
`);

fs.writeFileSync('lib/paystack.js', `const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const BASE_URL = 'https://api.paystack.co';

async function paystackRequest(path, method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      Authorization: \`Bearer \${PAYSTACK_SECRET_KEY}\`,
      'Content-Type': 'application/json',
    },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(\`\${BASE_URL}\${path}\`, options);
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Paystack request failed');
  return data;
}

// Initialize a payment transaction
// Returns { authorization_url, access_code, reference }
export async function initializePayment({ email, amount, callbackUrl, metadata = {} }) {
  const data = await paystackRequest('/transaction/initialize', 'POST', {
    email,
    amount: Math.round(amount * 100), // convert to kobo
    callback_url: callbackUrl,
    metadata,
  });
  return data.data;
}

// Verify a payment by reference
// Returns the full transaction object
export async function verifyPayment(reference) {
  const data = await paystackRequest(\`/transaction/verify/\${encodeURIComponent(reference)}\`);
  return data.data;
}
`);

console.log('✅ lib/cloudinary.js and lib/paystack.js created successfully.');
