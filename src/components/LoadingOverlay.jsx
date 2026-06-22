export default function LoadingOverlay({ show }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-white/50 z-[60] flex items-center justify-center">
      <div className="w-10 h-10 border-[3px] border-primary-light border-t-primary rounded-full animate-spin" />
    </div>
  );
}
