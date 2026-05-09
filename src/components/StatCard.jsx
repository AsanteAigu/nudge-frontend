import { motion } from 'framer-motion';
import { staggerItem } from '../animations/presets';

/**
 * Bento grid stat card — from STYLE_GUIDE.md Stat Card pattern.
 */
export default function StatCard({ label, value, sub, loading }) {
  if (loading) {
    return (
      <div className="bg-bg-surface rounded-2xl border border-bg-overlay p-6">
        <div className="h-3 w-24 bg-bg-elevated rounded animate-pulse mb-3" />
        <div className="h-9 w-16 bg-bg-elevated rounded animate-pulse mb-2" />
        <div className="h-3 w-20 bg-bg-elevated rounded animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerItem}
      className="bg-bg-surface rounded-2xl border border-bg-overlay p-6 hover:shadow-md transition-shadow duration-200"
    >
      <p className="text-nudge-muted text-sm font-medium mb-1">{label}</p>
      <p className="text-4xl font-extrabold text-nudge-text">{value ?? 0}</p>
      {sub && <p className="text-accent-primary text-sm font-medium mt-1">{sub}</p>}
    </motion.div>
  );
}
