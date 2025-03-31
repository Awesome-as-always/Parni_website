import { getImagePath } from '../image-paths';

describe('getImagePath', () => {
  const tests = [
    {
      name: "Intelligent Organizations Index Image",
      inputs: {
        imagePath: "images/intelligent_organization.jpeg",
        section: "musings",
        fullSlug: "musings/the_future/intelligent_organizations/index"
      },
      expectedPath: "/musings/the_future/intelligent_organizations/images/intelligent_organization.jpeg"
    },
    {
      name: "Regular Post Image",
      inputs: {
        imagePath: "images/some-image.jpg",
        section: "musings",
        fullSlug: "musings/the_future/some-post"
      },
      expectedPath: "/musings/the_future/some-post/images/some-image.jpg"
    },
    {
      name: "Absolute Path",
      inputs: {
        imagePath: "/absolute/path/image.jpg",
        section: "musings",
        fullSlug: "musings/the_future"
      },
      expectedPath: "/absolute/path/image.jpg"
    },
    {
      name: "Index File Image",
      inputs: {
        imagePath: "images/index-image.jpg",
        section: "musings",
        fullSlug: "musings/the_future/index"
      },
      expectedPath: "/musings/the_future/images/index-image.jpg"
    }
  ];

  tests.forEach(test => {
    it(test.name, () => {
      const { imagePath, section, fullSlug } = test.inputs;
      const result = getImagePath(imagePath, section, fullSlug);
      console.log(`Test: ${test.name}`);
      console.log(`Input:`, test.inputs);
      console.log(`Expected: ${test.expectedPath}`);
      console.log(`Got:      ${result}`);
      expect(result).toBe(test.expectedPath);
    });
  });
}); 