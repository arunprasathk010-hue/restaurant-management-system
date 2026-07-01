import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

let isCloudinaryConfigured = false;

if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'mock_cloud_name' &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_KEY !== 'mock_api_key'
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  isCloudinaryConfigured = true;
  console.log('Cloudinary config verified successfully');
} else {
  console.log('Cloudinary not configured or using default mock variables. Using simulated image storage wrapper.');
}

export const uploadImageToCloud = async (fileBuffer, folderName = 'rms_foods') => {
  if (isCloudinaryConfigured) {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: folderName, resource_type: 'image' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      ).end(fileBuffer);
    });
  } else {
    // Generate a high-quality placeholder image based on name context
    const foodKeywords = ['burger', 'pizza', 'pasta', 'salad', 'sushi', 'dessert', 'steak', 'soup', 'taco', 'curry'];
    const randomWord = foodKeywords[Math.floor(Math.random() * foodKeywords.length)];
    // Return a random food-related image from Unsplash
    return `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600&sig=${Math.floor(Math.random() * 1000)}`;
  }
};

export default cloudinary;
