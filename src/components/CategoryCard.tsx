import React from 'react';
import { Category } from '../types';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface CategoryCardProps {
  key?: any;
  category: Category;
  onSelect: (categoryName: string) => void;
}

export default function CategoryCard({ category, onSelect }: CategoryCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={() => onSelect(category.name)}
      className="group relative h-72 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl cursor-pointer border border-neutral-100 dark:border-neutral-900 bg-neutral-100 dark:bg-neutral-900 transition-all duration-300"
      id={`category-card-${category.id}`}
    >
      <img
        src={category.image}
        alt={category.name}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        referrerPolicy="no-referrer"
      />
      {/* Absolute gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-6" />

      {/* Category Content */}
      <div className="absolute bottom-0 left-0 w-full p-6 text-white z-10">
        <h3 className="text-lg font-bold tracking-tight mb-1 font-sans group-hover:text-amber-400 transition-colors">
          {category.name}
        </h3>
        <p className="text-xs text-neutral-300 leading-relaxed line-clamp-2 mb-4 font-sans font-light">
          {category.description}
        </p>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 group-hover:text-white transition-colors">
          Explore Craft Collection
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </motion.div>
  );
}
