type Props = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export const AiActions = ({ value, onChange, className }: Props) => {
  // Standalone builder mode: AI actions are disabled (no backend / API key management here).
  // Keeping the component as a no-op avoids touching all dialog layouts that reference it.
  void value;
  void onChange;
  void className;
  return null;
};
