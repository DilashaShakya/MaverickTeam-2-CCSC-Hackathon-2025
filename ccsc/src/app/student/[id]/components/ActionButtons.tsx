import { Button } from "@/components/ui/button";
import { Save, Undo, Redo } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";

interface ActionButtonsProps {
  onSave: () => Promise<void>;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isSaving: boolean;
}

export default function ActionButtons({
  onSave,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  isSaving
}: ActionButtonsProps) {
  return (
    <div className="flex gap-2">
      <Tooltip content="Save changes">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onSave().catch(console.error)}
          disabled={isSaving}
          className="bg-white/80"
        >
          <Save className="w-4 h-4 mr-1" />
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </Tooltip>

      <Tooltip content="Undo last change">
        <Button
          variant="outline"
          size="sm"
          onClick={onUndo}
          disabled={!canUndo}
          className="bg-white/80"
        >
          <Undo className="w-4 h-4" />
        </Button>
      </Tooltip>

      <Tooltip content="Redo last undone change">
        <Button
          variant="outline"
          size="sm"
          onClick={onRedo}
          disabled={!canRedo}
          className="bg-white/80"
        >
          <Redo className="w-4 h-4" />
        </Button>
      </Tooltip>
    </div>
  );
}
