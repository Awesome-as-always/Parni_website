import { loadConfig } from '@/lib/content/resolver';
import Header from './Header';
import { Section } from '@/types/site';

interface HeaderContainerProps {
  sections: Section[];
}

export default async function HeaderContainer({ sections }: HeaderContainerProps) {
  // Load config on the server
  const config = loadConfig();
  
  // Process sections with config ordering
  const orderedSections = sections.map(section => ({
    ...section,
    // Title case the section title or ID if no title is provided
    title: section.title || 
      section.id.split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
    // Add order from config
    order: config.sections?.findIndex(s => s.id === section.id) ?? Infinity
  })).sort((a, b) => a.order - b.order);

  return <Header sections={orderedSections} />;
} 