// Test script to verify content configuration
const fs = require('fs');
const path = require('path');

// Define the content configuration directly since we can't import from ES modules
const contentConfig = {
  blogContentDir: 'blog',
  blogPostsDir: 'posts'
};

console.log('Content Configuration:');
console.log(contentConfig);

// Test URL generation
function testUrlGeneration() {
  console.log('\nTesting URL Generation:');
  
  const testSlugs = [
    `${contentConfig.blogContentDir}/${contentConfig.blogPostsDir}/the-future`,
    `${contentConfig.blogContentDir}/${contentConfig.blogPostsDir}/the-future/alife`,
    `${contentConfig.blogContentDir}/${contentConfig.blogPostsDir}/fiction/in_the_beginning`,
    'about',
    'about/experience'
  ];
  
  testSlugs.forEach(slug => {
    const url = `/${slug.replace(`${contentConfig.blogContentDir}/${contentConfig.blogPostsDir}/`, `${contentConfig.blogContentDir}/`)}`;
    console.log(`Slug: ${slug} -> URL: ${url}`);
  });
}

// Test path adjustment
function testPathAdjustment() {
  console.log('\nTesting Path Adjustment:');
  
  const testPaths = [
    `${contentConfig.blogContentDir}/the-future`,
    `${contentConfig.blogContentDir}/fiction`,
    'about',
    'about/experience'
  ];
  
  testPaths.forEach(path => {
    let adjustedPath = path;
    if (path.startsWith(`${contentConfig.blogContentDir}/`) && !path.startsWith(`${contentConfig.blogContentDir}/${contentConfig.blogPostsDir}/`)) {
      adjustedPath = path.replace(`${contentConfig.blogContentDir}/`, `${contentConfig.blogContentDir}/${contentConfig.blogPostsDir}/`);
    }
    console.log(`Path: ${path} -> Adjusted Path: ${adjustedPath}`);
  });
}

// Run the tests
testUrlGeneration();
testPathAdjustment();

// Test with different configuration
console.log('\nTesting with Different Configuration:');
const alternativeConfig = {
  blogContentDir: 'articles',
  blogPostsDir: 'content'
};

console.log('Alternative Configuration:');
console.log(alternativeConfig);

// Test URL generation with alternative config
function testAlternativeUrlGeneration() {
  console.log('\nTesting Alternative URL Generation:');
  
  const testSlugs = [
    `${alternativeConfig.blogContentDir}/${alternativeConfig.blogPostsDir}/the-future`,
    `${alternativeConfig.blogContentDir}/${alternativeConfig.blogPostsDir}/the-future/alife`,
    `${alternativeConfig.blogContentDir}/${alternativeConfig.blogPostsDir}/fiction/in_the_beginning`,
    'about',
    'about/experience'
  ];
  
  testSlugs.forEach(slug => {
    const url = `/${slug.replace(`${alternativeConfig.blogContentDir}/${alternativeConfig.blogPostsDir}/`, `${alternativeConfig.blogContentDir}/`)}`;
    console.log(`Slug: ${slug} -> URL: ${url}`);
  });
}

// Test path adjustment with alternative config
function testAlternativePathAdjustment() {
  console.log('\nTesting Alternative Path Adjustment:');
  
  const testPaths = [
    `${alternativeConfig.blogContentDir}/the-future`,
    `${alternativeConfig.blogContentDir}/fiction`,
    'about',
    'about/experience'
  ];
  
  testPaths.forEach(path => {
    let adjustedPath = path;
    if (path.startsWith(`${alternativeConfig.blogContentDir}/`) && !path.startsWith(`${alternativeConfig.blogContentDir}/${alternativeConfig.blogPostsDir}/`)) {
      adjustedPath = path.replace(`${alternativeConfig.blogContentDir}/`, `${alternativeConfig.blogContentDir}/${alternativeConfig.blogPostsDir}/`);
    }
    console.log(`Path: ${path} -> Adjusted Path: ${adjustedPath}`);
  });
}

// Run the alternative tests
testAlternativeUrlGeneration();
testAlternativePathAdjustment(); 