const { DEFAULT_IMAGES } = require('../constants');

function getImagePath(imagePath: string | undefined, section: string, fullSlug: string): string {
  if (!imagePath) {
    if (section && DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]) {
      return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
    }
    return DEFAULT_IMAGES.collection;
  }

  // If the image path is already absolute or a URL, return it as is
  if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
    return imagePath;
  }

  // Remove any './' prefix from the image path
  const cleanImagePath = imagePath.replace(/^\.\//, '');

  // Split the path into parts
  const pathParts = fullSlug.split('/');
  
  // Get the directory path by removing the last part (filename)
  // For both index.md and regular files, we want the full directory path
  const dirPath = pathParts.slice(0, -1).join('/');
  
  return `/${dirPath}/${cleanImagePath}`;
}

module.exports = { getImagePath }; 