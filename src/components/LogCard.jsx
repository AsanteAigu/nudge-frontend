import { motion } from 'framer-motion';
import { staggerItem } from '../animations/presets';

const STATUS_STYLES = {
  delivered: { dot: 'bg-accent-primary', label: 'Delivered' },
  failed:    { dot: 'bg-red-500',        label: 'Failed'    },
  skipped:   { dot: 'bg-nudge-muted',    label: 'No emails' },
  pending:   { dot: 'bg-amber-400',      label: 'Pending'   },
};

function formatRelativeTime(dateStr) {
  const now = new Date();
  const d = new Date(dateStr);
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Single log feed card with delivery status dot, timestamp, summary preview.
 */
export default function LogCard({ log }) {
  const status = STATUS_STYLES[log.delivery_status] || STATUS_STYLES.pending;
  const preview = log.summary_sent?.slice(0, 120) || '';
  const hasMore = (log.summary_sent?.length || 0) > 120;

  return (
    <motion.div
      variants={staggerItem}
      className="bg-bg-surface rounded-2xl border border-bg-overlay p-4 hover:shadow-sm transition-shadow duration-200"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${status.dot} flex-shrink-0`} />
          <span className="text-xs font-medium text-nudge-secondary">{status.label}</span>
          {log.emails_processed_count > 0 && (
            <span className="text-xs text-nudge-muted">
              · {log.emails_processed_count} email{log.emails_processed_count !== 1 ? 's' : ''} processed
            </span>
          )}
        </div>
        <span className="text-xs text-nudge-muted">{formatRelativeTime(log.created_at)}</span>
      </div>
      {preview && (
        <p className="text-sm text-nudge-secondary leading-relaxed whitespace-pre-line line-clamp-3">
          {preview}{hasMore ? '…' : ''}
        </p>
      )}
    </motion.div>
  );
}
