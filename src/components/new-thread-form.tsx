"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function NewThreadForm() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real application, this would handle form submission.
    alert("This form is for demonstration purposes and does not create a real thread.");
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Create a new thread</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="subject">Subject</Label>
            <Input type="text" id="subject" placeholder="Thread Subject" />
          </div>
          <div className="grid w-full gap-1.5">
            <Label htmlFor="comment">Comment</Label>
            <Textarea placeholder="Your comment here." id="comment" required />
          </div>
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="picture">Image</Label>
            <Input id="picture" type="file" />
          </div>
          <Button type="submit">Post</Button>
        </form>
      </CardContent>
    </Card>
  );
}
