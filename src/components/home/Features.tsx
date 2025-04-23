'use client';

import { 
  Lightbulb, 
  PenTool, 
  Code, 
  Brain, 
  Users, 
  BookOpen,
  LucideIcon
} from 'lucide-react';

interface Feature {
  title: string;
  description: string;
  icon: string;
}

interface FeaturesProps {
  features: Feature[];
  title?: string;
  description?: string;
}

const iconMap: Record<string, LucideIcon> = {
  lightbulb: Lightbulb,
  pen: PenTool,
  code: Code,
  brain: Brain,
  users: Users,
  book: BookOpen
};

export default function Features({ features, title = "What I Do", description = "Exploring the intersection of technology, innovation, and human potential" }: FeaturesProps) {
  return (
    <div className="py-24 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-4">
            {title}
          </h2>
          <p className="text-xl text-gray-600">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = iconMap[feature.icon] || Lightbulb;
            
            return (
              <div 
                key={index}
                className="group relative p-8 bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="relative z-10">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex-shrink-0">
                      <div className="p-3 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-xl shadow-md group-hover:shadow-lg transition-shadow duration-300">
                        <IconComponent className="w-6 h-6" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors duration-300">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                    {feature.description}
                  </p>
                </div>
                
                {/* Decorative background pattern */}
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-primary-100 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300 transform rotate-45" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 