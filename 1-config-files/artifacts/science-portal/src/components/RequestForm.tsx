import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

export function RequestForm({ onSubmit, isPending, onCancel }: { onSubmit: (data: any) => void; isPending?: boolean; onCancel: () => void }) {
  const [type, setType] = useState("");
  const [notes, setNotes] = useState("");
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!type) return;
    onSubmit({ type, notes });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Request Type</Label>
        <Select value={type} onValueChange={setType} required>
          <SelectTrigger data-testid="select-type" className="h-9">
            <SelectValue placeholder="Select request type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="enrollment">Enrollment Certificate</SelectItem>
            <SelectItem value="grade">Grade Statement</SelectItem>
            <SelectItem value="withdrawal">Course Withdrawal</SelectItem>
            <SelectItem value="postponement">Study Postponement</SelectItem>
            <SelectItem value="excuse">Subject Excuse</SelectItem>
            <SelectItem value="transcript">Official Transcript</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Purpose / Notes</Label>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          data-testid="textarea-notes"
          placeholder="Provide any relevant details or reason for this request…"
          rows={3}
          className="resize-none"
        />
      </div>
      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel} disabled={isPending}>Cancel</Button>
        <Button type="submit" data-testid="button-submit" className="flex-1" disabled={isPending || !type}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Request
        </Button>
      </div>
    </form>
  );
}
