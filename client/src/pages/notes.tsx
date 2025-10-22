import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FileAudio, Video, FileText, Search, Sparkles, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Note } from "@shared/schema";

export default function Notes() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: notes, isLoading } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
  });

  const filteredNotes = notes?.filter((note) => {
    const query = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(query) ||
      note.transcript.toLowerCase().includes(query)
    );
  }) || [];

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'audio':
        return FileAudio;
      case 'youtube':
        return Video;
      case 'text':
        return FileText;
      default:
        return FileText;
    }
  };

  const formatDuration = (seconds: number | null | undefined) => {
    if (!seconds) return null;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight">My Notes</h1>
          <p className="text-lg text-muted-foreground" data-testid="text-notes-count">
            {notes?.length || 0} transcribed {notes?.length === 1 ? 'note' : 'notes'}
          </p>
        </div>
        <Link href="/upload" data-testid="link-new-transcription">
          <Button size="lg">
            <Sparkles className="mr-2 h-4 w-4" />
            New Transcription
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search notes by title or content..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-notes"
        />
      </div>

      {/* Notes Grid */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : filteredNotes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => {
            const SourceIcon = getSourceIcon(note.sourceType);
            const duration = formatDuration(note.duration);

            return (
              <Link key={note.id} href={`/notes/${note.id}`} data-testid={`link-note-${note.id}`}>
                <Card className="hover-elevate cursor-pointer transition-all h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 flex-shrink-0">
                        <SourceIcon className="h-5 w-5 text-primary" />
                      </div>
                      {duration && (
                        <span className="text-xs text-muted-foreground px-2 py-1 rounded-md bg-muted">
                          {duration}
                        </span>
                      )}
                    </div>
                    <CardTitle className="line-clamp-2">{note.title}</CardTitle>
                    <CardDescription className="line-clamp-3">
                      {note.transcript}
                    </CardDescription>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                      <Calendar className="h-3 w-3" />
                      {new Date(note.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="text-center py-12">
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                {searchQuery ? (
                  <Search className="h-8 w-8 text-muted-foreground" />
                ) : (
                  <FileText className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
            </div>
            <h3 className="text-xl font-semibold mb-2">
              {searchQuery ? 'No notes found' : 'No notes yet'}
            </h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              {searchQuery
                ? 'Try adjusting your search query'
                : 'Create your first transcription to get started'}
            </p>
            {!searchQuery && (
              <Link href="/upload" data-testid="link-create-first-note">
                <Button className="mt-6">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Create First Note
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
